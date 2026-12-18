import { ProviderError } from "./gemini";

const MISTRAL_MODEL = "openrouter/free";

export async function callMistral(prompt: string): Promise<string> {
  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) throw new ProviderError("no_key", "MISTRAL_API_KEY is not set");

  let res: Response;
  try {
    res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model:"openrouter/free",
        messages: [{ role: "user", content: prompt }],
      }),
    });
  } catch {
    throw new ProviderError("unavailable", "Network error reaching Mistral");
  }

  if (res.status === 429) {
    throw new ProviderError("rate_limited", "Mistral rate limit hit");
  }
  if (!res.ok) {
    throw new ProviderError("unavailable", `Mistral returned ${res.status}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) {
    throw new ProviderError("unavailable", "Mistral returned an empty response");
  }
  return text;
}
