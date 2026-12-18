import { NextRequest } from "next/server";
import { callGemini, ProviderError } from "@/lib/providers/gemini";
import { callGroq } from "@/lib/providers/groq";
import { callMistral } from "@/lib/providers/mistral";
import { checkAndConsume } from "@/lib/rateLimit";
import { CouncilModel, SeatResult, StreamEvent } from "@/lib/types";

export const runtime = "nodejs";

// Free-tier ceilings we self-impose server-side, per client IP-ish key.
// Groq's free tier is the tightest at ~30 req/min; we stay comfortably under.
const LIMITS: Record<CouncilModel, { limit: number; windowMs: number }> = {
  gemini: { limit: 15, windowMs: 60_000 },
  groq: { limit: 25, windowMs: 60_000 },
  mistral: { limit: 15, windowMs: 60_000 },
};

const CALLERS: Record<CouncilModel, (prompt: string) => Promise<string>> = {
  gemini: callGemini,
  groq: callGroq,
  mistral: callMistral,
};

function encodeEvent(event: StreamEvent) {
  return new TextEncoder().encode(JSON.stringify(event) + "\n");
}

export async function POST(req: NextRequest) {
  const { prompt, models } = (await req.json()) as {
    prompt?: string;
    models?: CouncilModel[];
  };

  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    return new Response(JSON.stringify({ error: "A prompt is required." }), {
      status: 400,
    });
  }

  const requested: CouncilModel[] =
    models && models.length ? models : ["gemini", "groq", "mistral"];

  const clientKey =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";

  const stream = new ReadableStream({
    async start(controller) {
      await Promise.allSettled(
        requested.map(async (model) => {
          const started = Date.now();

          const { allowed } = checkAndConsume(
            `${clientKey}:${model}`,
            LIMITS[model].limit,
            LIMITS[model].windowMs
          );

          if (!allowed) {
            const seat: SeatResult = {
              model,
              status: "error",
              content: "",
              errorKind: "rate_limited",
              latencyMs: null,
            };
            controller.enqueue(encodeEvent({ type: "result", seat }));
            return;
          }

          try {
            const content = await CALLERS[model](prompt);
            const seat: SeatResult = {
              model,
              status: "success",
              content,
              errorKind: null,
              latencyMs: Date.now() - started,
            };
            controller.enqueue(encodeEvent({ type: "result", seat }));
          } catch (err) {
            const kind =
              err instanceof ProviderError ? err.kind : "unavailable";
            const seat: SeatResult = {
              model,
              status: "error",
              content: "",
              errorKind: kind,
              latencyMs: Date.now() - started,
            };
            controller.enqueue(encodeEvent({ type: "result", seat }));
          }
        })
      );

      controller.enqueue(encodeEvent({ type: "done" }));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
