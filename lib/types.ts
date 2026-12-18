export type CouncilModel = "gemini" | "groq" | "mistral";

export type SeatStatus = "idle" | "pending" | "success" | "error";

export type SeatErrorKind = "rate_limited" | "unavailable" | "no_key" | null;

export interface SeatResult {
  model: CouncilModel;
  status: SeatStatus;
  content: string;
  errorKind: SeatErrorKind;
  latencyMs: number | null;
}

export interface StreamEvent {
  type: "result" | "done";
  seat?: SeatResult;
}

export interface ScoreEntry {
  model: CouncilModel;
  accuracy: number;
  clarity: number;
  completeness: number;
  total: number;
}

export interface JudgeVerdictData {
  scores: ScoreEntry[];
  winner: CouncilModel | "synthesis";
  reasoning: string;
  finalAnswer: string;
}

export const MODEL_LABEL: Record<CouncilModel, string> = {
  gemini: "Gemini",
  groq: "Groq · Llama",
  mistral: "Mistral",
};

export interface HistoryEntry {
  id: string;
  prompt: string;
  timestamp: number;
  seats: SeatResult[];
  verdict: JudgeVerdictData | null;
}
