// src/lib/gemini-keys.ts
//
// Reads every Gemini API key from the environment and shares the load between
// them. Several keys (for example from different Google accounts, each with its
// own quota) are used in rotation. A key that runs out of quota, or is
// rejected, rests for a while and the next key answers instead.
//
// Keys can be set in any of these forms (all are combined, duplicates ignored):
//   GEMINI_API_KEY=key1
//   GEMINI_API_KEYS=key1,key2,key3,key4,key5
//   GEMINI_API_KEY_1=key1 ... GEMINI_API_KEY_10=key10
//
// Keys stay on the server and are never logged.

export function getGeminiKeys(): string[] {
  const numbered = Array.from(
    { length: 10 },
    (_, i) => process.env["GEMINI_API_KEY_" + (i + 1)],
  );

  const all = [
    process.env.GEMINI_API_KEY,
    ...(process.env.GEMINI_API_KEYS ?? "").split(/[,\s]+/),
    ...numbered,
  ]
    .map((key) => key?.trim().replace(/^["']|["']$/g, ""))
    .filter((key): key is string => Boolean(key));

  return Array.from(new Set(all));
}

// A key that just failed is skipped until this time (kept in server memory)
const blockedUntil = new Map<string, number>();
let rotation = 0;

export function blockKey(key: string, ms: number) {
  if (ms > 0) blockedUntil.set(key, Date.now() + ms);
}

// Keys in the order they should be tried: round robin, so every request starts
// on a different key. Keys that are resting go last, and are still tried if
// nothing else is left (their rest may be over, or the error may have passed).
export function orderedGeminiKeys(): string[] {
  const keys = getGeminiKeys();
  if (keys.length === 0) return [];

  const start = rotation++ % keys.length;
  const rotated = keys.map((_, i) => keys[(start + i) % keys.length]);

  const now = Date.now();
  const ready = rotated.filter((key) => (blockedUntil.get(key) ?? 0) <= now);
  const resting = rotated.filter((key) => (blockedUntil.get(key) ?? 0) > now);
  return [...ready, ...resting];
}

// How long to rest a key after an error from Google
export function cooldownFromError(error: unknown): number {
  const e = error as {
    status?: number;
    message?: string;
    errorDetails?: unknown;
  };
  const status = Number(e?.status) || 0;
  let detail = String(e?.message ?? "");
  try {
    detail += " " + JSON.stringify(e?.errorDetails ?? "");
  } catch {
    // ignore
  }

  const isQuota = status === 429 || /quota|rate.?limit|RESOURCE_EXHAUSTED/i.test(detail);
  if (isQuota) {
    // Daily quota: no point retrying for a few hours
    if (/PerDay/i.test(detail)) return 3 * 60 * 60 * 1000;

    // Google often says exactly how long to wait ("retry in 34s" / "retryDelay")
    const seconds = Number(
      /retry in (\d+(?:\.\d+)?)s/i.exec(detail)?.[1] ??
        /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/.exec(detail)?.[1],
    );
    if (seconds > 0) return Math.min(Math.ceil(seconds) * 1000 + 3000, 60 * 60 * 1000);

    return 60 * 1000;
  }

  // Bad, revoked or blocked key
  if (status === 401 || status === 403 || /API key (not valid|expired)|API_KEY_INVALID/i.test(detail)) {
    return 60 * 60 * 1000;
  }

  // Timeouts and temporary server errors: a short rest only
  return 10 * 1000;
}
