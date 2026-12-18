// Simple in-memory sliding-window limiter. This resets whenever the server
// process restarts (e.g. on most serverless hosts), so it's a courtesy
// backstop for local/dev use, not a hard guarantee in production. It exists
// to stop a single Claude/browser session from blowing through Groq's free
// ~30 requests/minute limit by itself.

interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();

export function checkAndConsume(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; retryAfterMs: number } {
  const now = Date.now();
  const bucket = buckets.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

  if (bucket.timestamps.length >= limit) {
    const oldest = bucket.timestamps[0];
    const retryAfterMs = Math.max(0, windowMs - (now - oldest));
    buckets.set(key, bucket);
    return { allowed: false, retryAfterMs };
  }

  bucket.timestamps.push(now);
  buckets.set(key, bucket);
  return { allowed: true, retryAfterMs: 0 };
}
