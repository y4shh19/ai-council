import { HistoryEntry, MODEL_LABEL } from "@/lib/types";

export function HistoryPanel({
  history,
  onSelect,
  onClear,
}: {
  history: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
  onClear: () => void;
}) {
  if (history.length === 0) return null;

  return (
    <div className="rounded-lg border border-chamber-line bg-chamber-panel p-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium">Past sessions</p>
        <button
          type="button"
          onClick={onClear}
          className="text-xs text-chamber-muted hover:text-signal-error"
        >
          Clear
        </button>
      </div>
      <ul className="space-y-1.5">
        {history.map((entry) => (
          <li key={entry.id}>
            <button
              type="button"
              onClick={() => onSelect(entry)}
              className="w-full rounded-md border border-transparent px-3 py-2 text-left text-sm text-chamber-text/85 transition-colors hover:border-chamber-line hover:bg-chamber-bg/40"
            >
              <span className="line-clamp-1">{entry.prompt}</span>
              <span className="mt-0.5 block text-[11px] text-chamber-muted">
                {new Date(entry.timestamp).toLocaleString()}
                {entry.verdict &&
                  ` · ${entry.verdict.winner === "synthesis" ? "Synthesized" : MODEL_LABEL[entry.verdict.winner]}`}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
