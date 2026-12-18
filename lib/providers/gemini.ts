const GEMINI_MODEL = "gemini-3.7-flash";

export class ProviderError extends Error {
  kind: "rate_limited" | "unavailable" | "no_key";
  constructor(kind: "rate_limited" | "unavailable" | "no_key", message: string) {
    super(message);
    this.kind = kind;
  }
}

/**
 * Calls Gemini's generateContent endpoint with a single user turn.
 * Used both as a council seat and, separately, as the judge (see judgePrompt).
 */
export async function callGemini(
  prompt: string,
  opts?: { systemInstruction?: string; jsonMode?: boolean }
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new ProviderError("no_key", "GEMINI_API_KEY is not set");

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

  const body: Record<string, unknown> = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
  };
  if (opts?.systemInstruction) {
    body.systemInstruction = { parts: [{ text: opts.systemInstruction }] };
  }
  if (opts?.jsonMode) {
    body.generationConfig = { responseMimeType: "application/json" };
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ProviderError("unavailable", "Network error reaching Gemini");
  }

  if (res.status === 429) {
    throw new ProviderError("rate_limited", "Gemini rate limit hit");
  }
  if (!res.ok) {
    throw new ProviderError("unavailable", `Gemini returned ${res.status}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof text !== "string" || !text.trim()) {
    throw new ProviderError("unavailable", "Gemini returned an empty response");
  }
  return text;
}
