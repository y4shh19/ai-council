import { NextRequest, NextResponse } from "next/server";
import { callGemini, ProviderError } from "@/lib/providers/gemini";
import { buildJudgePrompt, parseJudgeResponse } from "@/lib/judgePrompt";
import { CouncilModel } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const { prompt, answers } = (await req.json()) as {
    prompt?: string;
    answers?: { model: CouncilModel; content: string }[];
  };

  if (!prompt || !answers || answers.length < 2) {
    return NextResponse.json(
      { error: "Judging requires at least two successful answers." },
      { status: 400 }
    );
  }

  const judgePrompt = buildJudgePrompt(prompt, answers);

  try {
    const raw = await callGemini(judgePrompt, {
      systemInstruction:
        "You are a rigorous, impartial evaluator. Follow the requested JSON schema exactly.",
      jsonMode: true,
    });
    const verdict = parseJudgeResponse(raw);
    return NextResponse.json(verdict);
  } catch (err) {
    const kind = err instanceof ProviderError ? err.kind : "unavailable";
    const message =
      kind === "rate_limited"
        ? "The judge model is rate limited right now. Try again shortly."
        : kind === "no_key"
          ? "GEMINI_API_KEY is not configured, so the judge can't run."
          : "The judge model couldn't produce a verdict for this round.";
    return NextResponse.json({ error: message, errorKind: kind }, { status: 502 });
  }
}
