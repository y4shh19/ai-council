import { CouncilModel } from "@/lib/types";

// Deliberately abstract "seal" marks rather than reproductions of any
// provider's actual logo/trademark — each is just a geometric monogram
// in that seat's accent color.

export function SeatSeal({
  model,
  className,
}: {
  model: CouncilModel;
  className?: string;
}) {
  switch (model) {
    case "gemini":
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path
            d="M16 4c0 6.627 5.373 12 12 12-6.627 0-12 5.373-12 12 0-6.627-5.373-12-12-12 6.627 0 12-5.373 12-12Z"
            fill="currentColor"
          />
        </svg>
      );
    case "groq":
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="6" y="6" width="20" height="20" rx="3" stroke="currentColor" strokeWidth="2" />
          <path d="M11 21V11l10 10V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "mistral":
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="5" y="14" width="6" height="6" fill="currentColor" />
          <rect x="13" y="8" width="6" height="6" fill="currentColor" />
          <rect x="13" y="20" width="6" height="6" fill="currentColor" />
          <rect x="21" y="14" width="6" height="6" fill="currentColor" />
        </svg>
      );
  }
}

export function GavelIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none">
      <rect
        x="4"
        y="24"
        width="16"
        height="3"
        rx="1"
        fill="currentColor"
      />
      <rect
        x="14.5"
        y="4"
        width="7"
        height="14"
        rx="1.5"
        transform="rotate(45 18 11)"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="19"
        y="15"
        width="10"
        height="3.2"
        rx="1"
        transform="rotate(45 24 16.6)"
        fill="currentColor"
      />
    </svg>
  );
}
