import { StateGraph, START, END } from "@langchain/langgraph";
import { z } from "zod";

import { retrieveTopTurns } from "./retrieval";
import { dummyConversation, dummyPatient, type ConversationTurn } from "./dummyCase";
import {
  extractCaseConcepts,
  retrieveKnowledgeFromCaseConcepts,
  extractConcepts,
} from "./medlib/medlib";
import { concepts } from "./medlib/terminology";
import type { KnowledgeChunk } from "./medlib/knowledge";

// Optional (only used if OPENAI_API_KEY exists)
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

const ConversationTurnSchema = z.object({
  id: z.string(),
  speaker: z.enum(["DrA", "DrB"]),
  text: z.string(),
});

const QAStateSchema = z.object({
  question: z.string(),
  retrieved: z.array(ConversationTurnSchema).default([]),
  caseConcepts: z.array(z.object({
    id: z.string(),
    type: z.string(),
    preferred: z.string(),
  })).default([]),
  kb: z.array(z.object({
    kbId: z.string(),
    title: z.string(),
    tags: z.array(z.string()),
    text: z.string(),
    sourceNote: z.string(),
  })).default([]),
  answer: z.string().default(""),
});

type QAState = z.infer<typeof QAStateSchema>;

/**
 * Node 1: Retrieve case snippets (conversation turns) based on the question.
 * This is the "case store" - what's true about this patient/case.
 */
const retrieveCaseNode = async (state: QAState) => {
  const retrieved = retrieveTopTurns(dummyConversation, state.question, 4);
  return { retrieved };
};

/**
 * Node 2: Extract concepts from the retrieved case snippets.
 * Key shift: concepts come from what doctors are discussing, not just the question.
 */
const extractCaseConceptsNode = async (state: QAState) => {
  const retrieved = state.retrieved ?? [];
  const caseConcepts = extractCaseConcepts(retrieved).map(c => ({
    id: c.id,
    type: c.type,
    preferred: c.preferred,
  }));
  return { caseConcepts };
};

/**
 * Node 3: Retrieve general medical KB using case-derived concepts.
 * The query to the KB is built from case concepts, not the original question.
 */
const retrieveGeneralKBNode = async (state: QAState) => {
  const caseConcepts = state.caseConcepts ?? [];
  
  // Look up full Concept objects from the terminology list (to get synonyms for KB query)
  const fullConcepts = caseConcepts
    .map(c => concepts.find(concept => concept.id === c.id))
    .filter((c): c is typeof concepts[0] => c !== undefined);
  
  const kb = retrieveKnowledgeFromCaseConcepts(fullConcepts, 3);
  return { kb };
};

function hasOpenAIKey(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

const answerNode = async (state: QAState) => {
  // Be defensive: some fields may be missing in partial states depending on the pipeline.
  const retrieved = state.retrieved ?? [];
  const caseConcepts = state.caseConcepts ?? [];
  const kb = state.kb ?? [];

  // Out-of-the-box deterministic mode (no API key needed)
  if (!hasOpenAIKey()) {
    // Structure output: case evidence vs general rationale
    const caseEvidence = retrieved
      .map((t) => `  • ${t.speaker}: "${t.text}"`)
      .join("\n");

    const kbCitations = kb
      .map((k) => `  • [${k.kbId}] ${k.title}: ${k.text}`)
      .join("\n");

    const conceptsList = caseConcepts.map(c => c.preferred).join(", ") || "None";

    const answer =
      `## Answer\n\n` +
      `### From the case:\n` +
      `${caseEvidence}\n\n` +
      `### Case concepts identified:\n` +
      `${conceptsList}\n\n` +
      `### General rationale (medical knowledge):\n` +
      `${kbCitations}\n\n` +
      `### Synthesis:\n` +
      `Based on the case discussion, the team is holding metformin and lisinopril due to ` +
      `acute kidney injury (creatinine rising from 1.5 to 2.1) and hypotension. ` +
      `The general medical knowledge explains the rationale: metformin is held during AKI ` +
      `due to renal clearance concerns and rare lactic acidosis risk; ACE inhibitors like ` +
      `lisinopril are held during hypotension/AKI because they can worsen renal perfusion. ` +
      `These medications should be restarted once hemodynamics and kidney function stabilize.\n`;

    return { answer };
  }

  // LLM mode (grounded on retrieved snippets + patient objective data)
  const model = new ChatOpenAI({
    model: "gpt-4o-mini",
    temperature: 0.2,
  });

  const context = [
    `PATIENT (dummy):`,
    `Age/Sex: ${dummyPatient.age}${dummyPatient.sex}`,
    `PMH: ${dummyPatient.pmh.join(", ")}`,
    `Home meds: ${dummyPatient.medsHome.join(", ")}`,
    `Allergies: ${dummyPatient.allergies.join(", ")}`,
    `Presentation: ${dummyPatient.presentation}`,
    `Vitals: ${JSON.stringify(dummyPatient.objective.vitals)}`,
    `Labs: ${JSON.stringify(dummyPatient.objective.labs)}`,
    `Imaging: ${dummyPatient.objective.imaging}`,
    ``,
    `CASE EVIDENCE (from doctor discussion):`,
    ...retrieved.map((t) => `  • ${t.speaker}: "${t.text}"`),
    ``,
    `CASE CONCEPTS (extracted from case discussion):`,
    ...caseConcepts.map((c) => `  • ${c.preferred} (${c.type})`),
    ``,
    `GENERAL MEDICAL KNOWLEDGE (public guidelines/textbooks):`,
    ...kb.map((k) => `  • [${k.kbId}] ${k.title}: ${k.text}`),
  ].join("\n");

  const system = new SystemMessage(
    [
      "You are a clinical QA assistant that grounds answers in case evidence and supports them with general medical knowledge.",
      "Structure your answer clearly:",
      "1. From the case: quote specific evidence from the case discussion",
      "2. General rationale: cite general medical knowledge that explains the reasoning",
      "3. Boundary: distinguish what's observed in the case vs. general knowledge",
      "4. If case evidence is thin, ask targeted follow-up questions rather than speculating.",
      "Be concise, problem-oriented, and cite your sources.",
    ].join(" ")
  );

  const user = new HumanMessage(
    `Question: ${state.question}\n\nContext:\n${context}`
  );

  const resp = await model.invoke([system, user]);
  return { answer: resp.content.toString() };
};

/**
 * Pipeline A: Full case-driven pipeline.
 * Flow: question → retrieve case → extract case concepts → retrieve general KB → generate answer
 * 
 * Key architecture:
 * - Case store (conversation) drives what we look up in general KB
 * - KB retrieval query is built from case concepts, not the original question
 */
export const qaGraphFull = new StateGraph(QAStateSchema)
  .addNode("retrieveCase", retrieveCaseNode)
  .addNode("extractCaseConcepts", extractCaseConceptsNode)
  .addNode("retrieveGeneralKB", retrieveGeneralKBNode)
  .addNode("generateAnswer", answerNode)
  .addEdge(START, "retrieveCase")
  .addEdge("retrieveCase", "extractCaseConcepts")
  .addEdge("extractCaseConcepts", "retrieveGeneralKB")
  .addEdge("retrieveGeneralKB", "generateAnswer")
  .addEdge("generateAnswer", END)
  .compile();

/**
 * Pipeline B: Conversation-only (no general KB).
 * Flow: question → retrieve case → generate answer
 * 
 * This pipeline only uses case evidence, no general medical knowledge retrieval.
 */
export const qaGraphConversationOnly = new StateGraph(QAStateSchema)
  .addNode("retrieveCase", retrieveCaseNode)
  .addNode("generateAnswer", answerNode)
  .addEdge(START, "retrieveCase")
  .addEdge("retrieveCase", "generateAnswer")
  .addEdge("generateAnswer", END)
  .compile();

// Backwards-compatible default export (keeps original behaviour)
export const qaGraph = qaGraphFull;

export type { ConversationTurn };
