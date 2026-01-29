import { concepts, type Concept } from "./terminology";
import { knowledgeBase, type KnowledgeChunk } from "./knowledge";

function normalizeText(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
}

function tokenize(s: string) {
  return normalizeText(s).split(/\s+/).filter(Boolean);
}

/**
 * Find concepts whose synonyms appear in the text.
 * Very simple: substring matching on normalized text.
 */
export function extractConcepts(text: string): Concept[] {
  const normalized = normalizeText(text);
  const hits: Concept[] = [];
  for (const c of concepts) {
    if (c.synonyms.some((syn) => normalized.includes(normalizeText(syn).trim()))) {
      hits.push(c);
    }
  }
  // Deduplicate by id
  return Array.from(new Map(hits.map((h) => [h.id, h])).values());
}

/**
 * Extract concepts from multiple case snippets (conversation turns).
 * This is the key difference: concepts are derived from what doctors are discussing,
 * not just from the user's question.
 */
export function extractCaseConcepts(caseSnippets: Array<{ text: string }>): Concept[] {
  // Combine all case snippet text
  const combinedText = caseSnippets.map(s => s.text).join(" ");
  return extractConcepts(combinedText);
}

/**
 * Build a KB query string from case concepts.
 * This query is what drives general medical knowledge retrieval.
 */
export function buildKBQueryFromCaseConcepts(caseConcepts: Concept[]): string {
  // Build a query that combines concept names and types
  const terms: string[] = [];
  
  for (const concept of caseConcepts) {
    // Add preferred name
    terms.push(concept.preferred.toLowerCase());
    
    // Add key synonyms (first 2-3 most relevant)
    const keySynonyms = concept.synonyms.slice(0, 2);
    terms.push(...keySynonyms.map(s => s.toLowerCase()));
  }
  
  // Deduplicate and join
  return Array.from(new Set(terms)).join(" ");
}

/**
 * Simple KB retrieval: score chunks by overlap between query tokens and chunk tags/text.
 * The query can come from the question OR from case-derived concepts.
 */
export function retrieveKnowledge(query: string, k = 3): KnowledgeChunk[] {
  const qTokens = new Set(tokenize(query));

  const scored = knowledgeBase.map((chunk) => {
    const haystackTokens = new Set([
      ...chunk.tags.flatMap(tokenize),
      ...tokenize(chunk.title),
      ...tokenize(chunk.text),
    ]);

    let score = 0;
    for (const t of qTokens) if (haystackTokens.has(t)) score++;

    return { chunk, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((x) => x.chunk);
}

/**
 * Retrieve general medical KB using case-derived concepts.
 * This is the key shift: KB retrieval is driven by what's in the case, not just the question.
 */
export function retrieveKnowledgeFromCaseConcepts(
  caseConcepts: Concept[],
  k = 3
): KnowledgeChunk[] {
  const kbQuery = buildKBQueryFromCaseConcepts(caseConcepts);
  return retrieveKnowledge(kbQuery, k);
}
