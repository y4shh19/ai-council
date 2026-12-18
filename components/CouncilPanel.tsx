import { CouncilModel, MODEL_LABEL, SeatResult } from "@/lib/types";
import { SeatSeal } from "./icons";

const ACCENT: Record<CouncilModel, string> = {
  gemini: "text-seat-gemini border-seat-gemini/40",
  groq: "text-seat-groq border-seat-groq/40",
  mistral: "text-seat-mistral border-seat-mistral/40",
};

const ACCENT_BG: Record<CouncilModel, string> = {
  gemini: "bg-seat-gemini/10",
  groq: "bg-seat-groq/10",
  mistral: "bg-seat-mistral/10",
};

function errorCopy(kind: SeatResult["errorKind"]) {
  switch (kind) {
    case "rate_limited":
      return "Rate limited — try again in a moment.";
    case "no_key":
      return "No API key configured for this seat.";
    default:
      return "This seat is unavailable right now.";
  }
}

export function CouncilPanel({
  model,
  seat,
  isWinner,
}: {
  model: CouncilModel;
  seat: SeatResult | undefined;
  isWinner: boolean;
}) {
  const status = seat?.status ?? "idle";

  return (
    <div
      className={`relative flex flex-col rounded-lg border bg-chamber-panel p-5 transition-shadow duration-500 ${
        isWinner
          ? "border-brass/60 shadow-glow"
          : `border-chamber-line ${status === "pending" ? "animate-pulseGlow" : ""}`
      }`}
    >
      <div className="mb-4 flex items-center gap-3">
        <div className={`flex h-9 w-9 items-center justify-center rounded-full border ${ACCENT[model]} ${ACCENT_BG[model]}`}>
          <SeatSeal model={model} className={`h-5 w-5 ${ACCENT[model]}`} />
        </div>
        <div>
          <p className="font-display text-base leading-none">{MODEL_LABEL[model]}</p>
          <p className="mt-1 text-xs text-chamber-muted">
            {status === "idle" && "Awaiting the question"}
            {status === "pending" && "Deliberating…"}
            {status === "success" && seat?.latencyMs != null && `Answered in ${(seat.latencyMs / 1000).toFixed(1)}s`}
            {status === "error" && "No answer"}
          </p>
        </div>
        {isWinner && (
          <span className="ml-auto rounded-full border border-brass/50 bg-brass/10 px-2.5 py-1 text-[11px] tracking-wide text-brass">
            Favored
          </span>
        )}
      </div>

      <div className="min-h-[7rem] flex-1 text-sm leading-relaxed text-chamber-text/90">
        {status === "idle" && (
          <p className="text-chamber-muted">This seat will speak once a question is put before the council.</p>
        )}

        {status === "pending" && (
          <div className="space-y-2">
            <div className="h-2.5 w-11/12 animate-pulse rounded bg-chamber-line" />
            <div className="h-2.5 w-4/5 animate-pulse rounded bg-chamber-line" />
            <div className="h-2.5 w-full animate-pulse rounded bg-chamber-line" />
            <div className="h-2.5 w-3/5 animate-pulse rounded bg-chamber-line" />
          </div>
        )}

        {status === "error" && (
          <p className="text-signal-error">{errorCopy(seat?.errorKind ?? null)}</p>
        )}

        {status === "success" && (
          <p className="whitespace-pre-wrap">{seat!.content}</p>
        )}
      </div>
    </div>
  );
}
