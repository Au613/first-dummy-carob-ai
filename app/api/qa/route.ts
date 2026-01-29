import { NextResponse } from "next/server";
import {
  qaGraphFull,
  qaGraphConversationOnly,
} from "@/lib/graph";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);

    const question = typeof body?.question === "string" ? body.question.trim() : "";
    const pipeline =
      body?.pipeline === "conversation-only" ? "conversation-only" : "full";

    if (!question) {
      return NextResponse.json({ error: "Missing 'question'." }, { status: 400 });
    }

    const graph =
      pipeline === "conversation-only"
        ? qaGraphConversationOnly
        : qaGraphFull;

    const result = await graph.invoke({ question });

    return NextResponse.json({
      question,
      pipeline,
      retrieved: result.retrieved,
      caseConcepts: result.caseConcepts,
      kb: result.kb,
      answer: result.answer,
    });
  } catch (error: any) {
    console.error("QA API Error:", error);
    return NextResponse.json(
      { 
        error: "Internal server error", 
        details: error?.message || String(error),
        stack: process.env.NODE_ENV === "development" ? error?.stack : undefined
      },
      { status: 500 }
    );
  }
}
