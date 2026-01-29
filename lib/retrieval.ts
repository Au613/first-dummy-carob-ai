import type { ConversationTurn } from "./dummyCase";

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

export function retrieveTopTurns(
  conversation: ConversationTurn[],
  question: string,
  k = 4
): ConversationTurn[] {
  const qTokens = new Set(tokenize(question));
  const scored = conversation.map((turn) => {
    const tTokens = tokenize(turn.text);
    let score = 0;
    for (const tok of tTokens) if (qTokens.has(tok)) score += 1;
    return { turn, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((x) => x.turn);
}
