"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PromptInput } from "@/components/PromptInput";
import { CouncilPanel } from "@/components/CouncilPanel";
import { JudgeVerdict } from "@/components/JudgeVerdict";
import { HistoryPanel } from "@/components/HistoryPanel";
import {
  CouncilModel,
  HistoryEntry,
  JudgeVerdictData,
  SeatResult,
  StreamEvent,
} from "@/lib/types";

const ALL_MODELS: CouncilModel[] = ["gemini", "groq", "mistral"];
const HISTORY_KEY = "ai-council:history";
const GROQ_CALLS_KEY = "ai-council:groq-calls";
const GROQ_CLIENT_LIMIT = 25; // stay under Groq's free ~30/min ceiling
const GROQ_WINDOW_MS = 60_000;

function emptySeats(): Record<CouncilModel, SeatResult | undefined> {
  return { gemini: undefined, groq: undefined, mistral: undefined };
}

function readGroqCallTimestamps(): number[] {
  try {
    const raw = localStorage.getItem(GROQ_CALLS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as number[];
    const cutoff = Date.now() - GROQ_WINDOW_MS;
    return parsed.filter((t) => t > cutoff);
  } catch {
    return [];
  }
}

function recordGroqCall() {
  const timestamps = readGroqCallTimestamps();
  timestamps.push(Date.now());
  localStorage.setItem(GROQ_CALLS_KEY, JSON.stringify(timestamps));
}

export default function Page() {
  const [prompt, setPrompt] = useState("");
  const [selectedModels, setSelectedModels] = useState<CouncilModel[]>(ALL_MODELS);
  const [mode, setMode] = useState<"winner" | "synthesis">("winner");

  const [seats, setSeats] = useState<Record<CouncilModel, SeatResult | undefined>>(emptySeats());
  const [isLoading, setIsLoading] = useState(false);

  const [verdict, setVerdict] = useState<JudgeVerdictData | null>(null);
  const [isJudging, setIsJudging] = useState(false);
  const [judgeError, setJudgeError] = useState<string | null>(null);
  const [judgeNote, setJudgeNote] = useState<string | null>(null);

  const [cooldownMessage, setCooldownMessage] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch {
      // ignore malformed local history
    }
  }, []);

  function persistHistory(next: HistoryEntry[]) {
    setHistory(next);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next.slice(0, 20)));
  }

  const winnerModel = useMemo(() => {
    if (!verdict || verdict.winner === "synthesis") return null;
    return verdict.winner;
  }, [verdict]);

  async function runJudge(prompt: string, results: SeatResult[]) {
    const successes = results.filter((r) => r.status === "success");
    if (successes.length < 2) {
      setJudgeNote(
        successes.length === 1
          ? "Only one seat answered this round, so the judge is sitting this one out. Here's the lone answer above."
          : "No seat produced an answer this round, so there's nothing for the judge to review."
      );
      return;
    }

    setIsJudging(true);
    setJudgeError(null);
    setJudgeNote(null);

    try {
      const res = await fetch("/api/judge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          answers: successes.map((s) => ({ model: s.model, content: s.content })),
          mode,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setJudgeError(data.error ?? "The judge couldn't reach a verdict.");
        return;
      }

      setVerdict(data as JudgeVerdictData);

      persistHistory([
        {
          id: crypto.randomUUID(),
          prompt,
          timestamp: Date.now(),
          seats: results,
          verdict: data as JudgeVerdictData,
        },
        ...history,
      ]);
    } catch {
      setJudgeError("Couldn't reach the judge endpoint. Check your connection and try again.");
    } finally {
      setIsJudging(false);
    }
  }

  async function handleSubmit() {
    const trimmed = prompt.trim();
    if (!trimmed || isLoading) return;

    if (selectedModels.includes("groq")) {
      const recent = readGroqCallTimestamps();
      if (recent.length >= GROQ_CLIENT_LIMIT) {
        setCooldownMessage(
          "You've made a lot of Groq requests in the last minute — pausing briefly to stay inside its free-tier limit."
        );
        return;
      }
    }
    setCooldownMessage(null);

    setIsLoading(true);
    setVerdict(null);
    setJudgeError(null);
    setJudgeNote(null);

    const pending = emptySeats();
    for (const m of selectedModels) {
      pending[m] = { model: m, status: "pending", content: "", errorKind: null, latencyMs: null };
    }
    setSeats(pending);

    if (selectedModels.includes("groq")) recordGroqCall();

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const collected: SeatResult[] = [];

    try {
      const res = await fetch("/api/council", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed, models: selectedModels }),
        signal: controller.signal,
      });

      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
          const line = buffer.slice(0, newlineIndex).trim();
          buffer = buffer.slice(newlineIndex + 1);
          if (!line) continue;

          const event = JSON.parse(line) as StreamEvent;
          if (event.type === "result" && event.seat) {
            const seat = event.seat;
            collected.push(seat);
            setSeats((prev) => ({ ...prev, [seat.model]: seat }));
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        console.error("Council request failed", err);
      }
    } finally {
      setIsLoading(false);
    }

    await runJudge(trimmed, collected);
  }

  function handleSelectHistory(entry: HistoryEntry) {
    setPrompt(entry.prompt);
    const restored = emptySeats();
    for (const s of entry.seats) restored[s.model] = s;
    setSeats(restored);
    setVerdict(entry.verdict);
    setJudgeError(null);
    setJudgeNote(entry.verdict ? null : "Restored from history — this round had no verdict.");
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
      <header className="mb-10 text-center">
        <p className="mb-3 text-xs text-chamber-muted">Three seats. One question. One ruling.</p>
        <h1 className="font-display text-4xl italic text-brass sm:text-5xl">The AI Council</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-chamber-muted">
          Ask a question once. Gemini, Groq, and Mistral each answer independently, then a
          judge weighs their answers and rules on the best one.
        </p>
      </header>

      <div className="space-y-6">
        <PromptInput
          value={prompt}
          onChange={setPrompt}
          onSubmit={handleSubmit}
          isLoading={isLoading}
          selectedModels={selectedModels}
          onModelsChange={setSelectedModels}
          mode={mode}
          onModeChange={setMode}
          cooldownMessage={cooldownMessage}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          {selectedModels.map((model) => (
            <CouncilPanel
              key={model}
              model={model}
              seat={seats[model]}
              isWinner={winnerModel === model}
            />
          ))}
        </div>

        {(isJudging || verdict || judgeError || judgeNote) && (
          <JudgeVerdict
            verdict={verdict}
            isJudging={isJudging}
            errorMessage={judgeError}
            note={judgeNote}
          />
        )}

        <HistoryPanel
          history={history}
          onSelect={handleSelectHistory}
          onClear={() => persistHistory([])}
        />
      </div>
    </main>
  );
}
