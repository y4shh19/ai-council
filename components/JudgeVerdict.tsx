import { JudgeVerdictData, MODEL_LABEL } from "@/lib/types";
import { GavelIcon } from "./icons";
import { ScoreBars } from "./ScoreBars";

export function JudgeVerdict({
  verdict,
  isJudging,
  errorMessage,
  note,
}: {
  verdict: JudgeVerdictData | null;
  isJudging: boolean;
  errorMessage: string | null;
  note: string | null;
}) {
  if (note && !verdict && !isJudging && !errorMessage) {
    return (
      <div className="rounded-lg border border-chamber-line bg-chamber-panel p-6 text-sm text-chamber-muted">
        {note}
      </div>
    );
  }

  if (isJudging) {
    return (
      <div className="rounded-lg border border-chamber-line bg-chamber-panel p-6">
        <div className="mb-4 flex items-center gap-2 text-brass">
          <GavelIcon className="h-5 w-5 animate-pulseGlow" />
          <span className="font-display text-lg">The judge is deliberating…</span>
        </div>
        <div className="space-y-2">
          <div className="h-2.5 w-4/5 animate-pulse rounded bg-chamber-line" />
          <div className="h-2.5 w-3/5 animate-pulse rounded bg-chamber-line" />
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="rounded-lg border border-signal-error/40 bg-chamber-panel p-6 text-sm text-signal-error">
        {errorMessage}
      </div>
    );
  }

  if (!verdict) return null;

  const winnerLabel =
    verdict.winner === "synthesis" ? "A synthesized answer" : MODEL_LABEL[verdict.winner];

  return (
    <div className="animate-sealDrop rounded-lg border border-brass/40 bg-chamber-panelRaised p-6 shadow-glow sm:p-8">
      <div className="mb-5 flex items-center gap-3 border-b border-chamber-line pb-5">
        <GavelIcon className="h-6 w-6 text-brass" />
        <div>
          <p className="text-xs uppercase tracking-normal text-chamber-muted">Verdict</p>
          <p className="font-display text-xl text-brass">{winnerLabel} carries the council</p>
        </div>
      </div>

      <div className="grid gap-8 sm:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="mb-2 text-sm font-medium text-chamber-text">Reasoning</p>
          <p className="mb-6 text-sm leading-relaxed text-chamber-text/90">{verdict.reasoning}</p>

          <p className="mb-2 text-sm font-medium text-chamber-text">Final answer</p>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-chamber-text/90">
            {verdict.finalAnswer}
          </p>
        </div>

        <div>
          <p className="mb-3 text-sm font-medium text-chamber-text">Scoring</p>
          <ScoreBars scores={verdict.scores} />
        </div>
      </div>
    </div>
  );
}
