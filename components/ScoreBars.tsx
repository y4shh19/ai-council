import { CouncilModel, MODEL_LABEL, ScoreEntry } from "@/lib/types";

const ACCENT_BAR: Record<CouncilModel, string> = {
  gemini: "bg-seat-gemini",
  groq: "bg-seat-groq",
  mistral: "bg-seat-mistral",
};

const CRITERIA: { key: keyof ScoreEntry; label: string; max: number }[] = [
  { key: "accuracy", label: "Accuracy", max: 10 },
  { key: "clarity", label: "Clarity", max: 10 },
  { key: "completeness", label: "Completeness", max: 10 },
];

export function ScoreBars({ scores }: { scores: ScoreEntry[] }) {
  return (
    <div className="space-y-5">
      {scores.map((score) => (
        <div key={score.model}>
          <div className="mb-1.5 flex items-baseline justify-between">
            <span className="text-sm font-medium">{MODEL_LABEL[score.model]}</span>
            <span className="text-xs text-chamber-muted">{score.total} / 30</span>
          </div>
          <div className="space-y-1.5">
            {CRITERIA.map((c) => (
              <div key={c.key} className="flex items-center gap-2">
                <span className="w-24 shrink-0 text-[11px] text-chamber-muted">{c.label}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-chamber-line">
                  <div
                    className={`h-full rounded-full ${ACCENT_BAR[score.model]}`}
                    style={{ width: `${(Number(score[c.key]) / c.max) * 100}%` }}
                  />
                </div>
                <span className="w-4 text-right text-[11px] text-chamber-muted">{String(score[c.key])}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
