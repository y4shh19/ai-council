# The AI Council

Ask one question. Gemini, Groq, and Mistral each answer independently in
parallel, using free API tiers. A judge (Gemini) then scores the answers on
accuracy, clarity, and completeness, and either picks a winner or synthesizes
a best-of-all-worlds final answer.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Next.js API routes as the backend — no separate server
- `Promise.allSettled` fan-out so one provider failing/rate-limiting never
  blocks the others

## Getting free API keys

All three providers offer a free tier with no credit card required.

| Provider | Model used | Get a key |
|---|---|---|
| Google Gemini | `gemini-2.5-flash` | https://aistudio.google.com/apikey |
| Groq | `llama-3.3-70b-versatile`¹ | https://console.groq.com/keys |
| Mistral | `mistral-small-latest` (free "Experiment" tier) | https://console.mistral.ai/ |

¹ Groq periodically rotates/deprecates free models. If council calls start
returning "Model unavailable," check https://console.groq.com/docs/models
for the current model id and update `GROQ_MODEL` in
`lib/providers/groq.ts`.

Gemini doubles as the judge because it's free and has a large context
window, so you only strictly need a `GEMINI_API_KEY` to see the app work
end-to-end — the other two seats will just show "no key configured" until
you add theirs.

## Setup

```bash
npm install
cp .env.example .env.local
# then paste your keys into .env.local
npm run dev
```

Open http://localhost:3000.

`.env.local` is already in `.gitignore` — never commit real keys. All
provider calls happen inside API routes (`app/api/*/route.ts`), so keys are
read via `process.env` on the server and are never sent to the browser.

## How it works

1. `PromptInput` submits the question to `POST /api/council` along with the
   selected seats.
2. That route calls all selected providers with `Promise.allSettled` and
   streams each seat's result back to the client as newline-delimited JSON
   the moment it resolves — so panels fill in independently rather than all
   waiting on the slowest provider.
3. Once at least two seats succeed, the client calls `POST /api/judge`,
   which sends the question and all successful answers to Gemini with a
   rubric prompt and expects strict JSON back:
   `{ scores, winner, reasoning, finalAnswer }`.
4. If fewer than two seats succeeded, judging is skipped and the UI shows a
   note instead of a verdict.

## Reliability on free tiers

- Every provider call is wrapped so a 429 or 5xx surfaces as a per-panel
  "Rate limited" or "Model unavailable" state instead of breaking the page.
- The server keeps a small in-memory sliding-window counter per
  client/provider pair (see `lib/rateLimit.ts`) as a courtesy backstop —
  note that this resets on server restart and isn't a hard multi-instance
  guarantee.
- The client also tracks its own recent Groq call timestamps in
  `localStorage` and pauses new submissions if you're about to exceed
  Groq's free ~30 requests/minute.
- The submit button is disabled while a request is in flight.

## Nice-to-haves included

- Toggle which of the three seats to include before asking.
- "Pick winner" vs "Synthesize" mode toggle.
- Local history of past council sessions, stored in `localStorage`.

## Project structure

```
app/
  api/council/route.ts   fan-out to providers, streams NDJSON results
  api/judge/route.ts     rubric-based judging via Gemini
  page.tsx               client orchestration: state, streaming, history
  layout.tsx, globals.css
components/
  PromptInput.tsx, CouncilPanel.tsx, JudgeVerdict.tsx,
  ScoreBars.tsx, ModelToggle.tsx, HistoryPanel.tsx, icons.tsx
lib/
  providers/gemini.ts, groq.ts, mistral.ts
  types.ts, rateLimit.ts, judgePrompt.ts
```
