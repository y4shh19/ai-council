import { CouncilModel, MODEL_LABEL } from "@/lib/types";

const ORDER: CouncilModel[] = ["gemini", "groq", "mistral"];

export function ModelToggle({
  selected,
  onChange,
  disabled,
}: {
  selected: CouncilModel[];
  onChange: (next: CouncilModel[]) => void;
  disabled: boolean;
}) {
  function toggle(model: CouncilModel) {
    if (selected.includes(model)) {
      if (selected.length === 1) return; // keep at least one seat filled
      onChange(selected.filter((m) => m !== model));
    } else {
      onChange([...selected, model]);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {ORDER.map((model) => {
        const active = selected.includes(model);
        return (
          <button
            key={model}
            type="button"
            disabled={disabled}
            onClick={() => toggle(model)}
            aria-pressed={active}
            className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors disabled:opacity-50 ${
              active
                ? "border-brass/50 bg-brass/10 text-brass"
                : "border-chamber-line text-chamber-muted hover:border-chamber-muted"
            }`}
          >
            {MODEL_LABEL[model]}
          </button>
        );
      })}
    </div>
  );
}
