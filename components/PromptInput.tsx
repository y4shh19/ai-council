import { CouncilModel } from "@/lib/types";
import { ModelToggle } from "./ModelToggle";

export function PromptInput({
  value,
  onChange,
  onSubmit,
  isLoading,
  selectedModels,
  onModelsChange,
  mode,
  onModeChange,
  cooldownMessage,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  selectedModels: CouncilModel[];
  onModelsChange: (m: CouncilModel[]) => void;
  mode: "winner" | "synthesis";
  onModeChange: (m: "winner" | "synthesis") => void;
  cooldownMessage: string | null;
}) {
  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (!isLoading) onSubmit();
    }
  }

  return (
    <div className="rounded-lg border border-chamber-line bg-chamber-panel p-5 sm:p-6">
      <label htmlFor="petition" className="mb-2 block text-sm text-chamber-muted">
        Put a question before the council
      </label>
      <textarea
        id="petition"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={isLoading}
        rows={3}
        placeholder="Ask anything — the council will each answer, then the judge will rule."
        className="w-full resize-none rounded-md border border-chamber-line bg-chamber-bg/60 p-3.5 text-sm leading-relaxed text-chamber-text placeholder:text-chamber-muted/70 focus:border-brass/50 disabled:opacity-60"
      />

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          <ModelToggle selected={selectedModels} onChange={onModelsChange} disabled={isLoading} />

          <div className="flex items-center gap-1 rounded-full border border-chamber-line p-1 text-xs">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => onModeChange("winner")}
              className={`rounded-full px-3 py-1 transition-colors ${
                mode === "winner" ? "bg-brass/15 text-brass" : "text-chamber-muted"
              }`}
            >
              Pick winner
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => onModeChange("synthesis")}
              className={`rounded-full px-3 py-1 transition-colors ${
                mode === "synthesis" ? "bg-brass/15 text-brass" : "text-chamber-muted"
              }`}
            >
              Synthesize
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={isLoading || !value.trim()}
          className="rounded-md bg-brass px-5 py-2.5 text-sm font-medium text-chamber-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isLoading ? "In session…" : "Convene the council"}
        </button>
      </div>

      {cooldownMessage && (
        <p className="mt-3 text-xs text-signal-error">{cooldownMessage}</p>
      )}
    </div>
  );
}
