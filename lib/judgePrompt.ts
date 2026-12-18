import { CouncilModel, JudgeVerdictData, MODEL_LABEL } from "./types";

export function buildJudgePrompt(
  question: string,
  answers: { model: CouncilModel; content: string }[]
): string {
  const answerBlocks = answers
    .map((a, i) => `Answer ${i + 1} (source id: "${a.model}"):\n${a.content}`)
    .join("\n\n---\n\n");

  return `You are the presiding judge of an AI council. Three council members were each asked the same question. Evaluate their answers against a strict rubric and either declare a winner or synthesize a best-of-all-worlds final answer.

QUESTION:
${question}

CANDIDATE ANSWERS:
${answerBlocks}

Score each answer from 1-10 (integers only) on:
- accuracy: is it factually correct and free of hallucination?
- clarity: is it well organized and easy to follow?
- completeness: does it fully address the question?

Then decide: pick a single winning source id if one answer is clearly best, OR set winner to "synthesis" if the best response should combine strengths from multiple answers. Either way, write a finalAnswer that is the best possible answer to the original question (if winner is a single source, finalAnswer may be that answer lightly cleaned up; if synthesis, merge the strongest parts of each).

Respond with ONLY valid JSON, no markdown fences, no commentary, matching exactly this shape:
{
  "scores": [{"model": "<source id>", "accuracy": <int>, "clarity": <int>, "completeness": <int>, "total": <int sum of the three>}],
  "winner": "<source id or \\"synthesis\\">",
  "reasoning": "<2-4 sentences explaining the verdict>",
  "finalAnswer": "<the final answer text>"
}`;
}

export function parseJudgeResponse(raw: string): JudgeVerdictData {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/, "")
    .replace(/```\s*$/, "");

  const parsed = JSON.parse(cleaned);

  const scores = (parsed.scores ?? []).map((s: any) => ({
    model: s.model,
    accuracy: Number(s.accuracy) || 0,
    clarity: Number(s.clarity) || 0,
    completeness: Number(s.completeness) || 0,
    total:
      Number(s.total) ||
      (Number(s.accuracy) || 0) + (Number(s.clarity) || 0) + (Number(s.completeness) || 0),
  }));

  const winner: CouncilModel | "synthesis" =
    parsed.winner === "synthesis" ? "synthesis" : (parsed.winner as CouncilModel);

  if (winner !== "synthesis" && !MODEL_LABEL[winner]) {
    throw new Error(`Judge returned unknown winner id: ${parsed.winner}`);
  }

  return {
    scores,
    winner,
    reasoning: String(parsed.reasoning ?? ""),
    finalAnswer: String(parsed.finalAnswer ?? ""),
  };
}
