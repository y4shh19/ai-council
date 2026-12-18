import { ProviderError } from "./gemini";

// Groq deprecates/rotates free-tier models periodically. Check
// https://console.groq.com/docs/models for the current list if this
// model name starts returning 400s.
const GROQ_MODEL = "openai/gpt-oss-120b";

export async function callGroq(prompt: string): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new ProviderError("no_key", "GROQ_API_KEY is not set");

  let res: Response;
  try {
    res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [{ role: "user", content: prompt }],
      }),
    });
  } catch {
    throw new ProviderError("unavailable", "Network error reaching Groq");
  }

  if (res.status === 429) {
    throw new ProviderError("rate_limited", "Groq rate limit hit");
  }
  if (!res.ok) {
    throw new ProviderError("unavailable", `Groq returned ${res.status}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) {
    throw new ProviderError("unavailable", "Groq returned an empty response");
  }
  return text;
}
