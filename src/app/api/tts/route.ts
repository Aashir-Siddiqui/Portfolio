// src/app/api/tts/route.ts
import { NextRequest, NextResponse } from "next/server";
import { Communicate } from "edge-tts-universal";

// Server-side text to speech: the same male voice on every device, because the
// audio is generated here instead of using whatever voices the phone or laptop
// has installed.
//
// Providers are tried one after another. When one fails or runs out of quota it
// is skipped for a while and the next one takes over:
//   1. Microsoft Edge neural voices (free, no API key, no card)
//   2. Gemini TTS: every model on every API key is tried in rotation
// If everything fails the route answers 5xx and the chatbot falls back to the
// browser's own voice.

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_CHARS = 1200;

// Providers that cost nothing. Background prefetching only ever uses these, so
// preparing audio in advance never spends Gemini quota.
const FREE_PROVIDERS = new Set(["edge"]);

// If the first provider hasn't answered after this long, the next one starts in
// parallel and whichever finishes first wins.
const HEDGE_MS = 2500;

// Change the order with TTS_PROVIDERS="gemini,edge" (comma separated)
const PROVIDER_ORDER = (process.env.TTS_PROVIDERS || "edge,gemini")
  .split(",")
  .map((name) => name.trim().toLowerCase())
  .filter(Boolean);

// Edge neural voices (male). Browse more with: npx edge-tts --list-voices
const EDGE_VOICE_EN = process.env.TTS_EDGE_VOICE || "en-US-ChristopherNeural";
const EDGE_VOICE_UR = process.env.TTS_EDGE_VOICE_UR || "ur-PK-AsadNeural";

// Gemini male prebuilt voices include: Charon, Orus, Puck, Fenrir, Alnilam, Iapetus
const GEMINI_VOICE = process.env.TTS_VOICE || "Charon";
const GEMINI_MODELS = Array.from(
  new Set(
    [
      process.env.TTS_MODEL,
      "gemini-3.8-flash-lite-tts",
      "gemini-3.8-flash-tts",
      "gemini-3.1-flash-tts-preview",
      "gemini-2.5-flash-preview-tts",
    ].filter((model): model is string => Boolean(model)),
  ),
);

type Audio = { data: Buffer; contentType: string };

/* ------------------------------ helpers ------------------------------ */

// Small in-memory limiter so the endpoint can't be used to burn quota
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 150;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);

  if (hits.size > 500) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
    }
  }
  return recent.length > MAX_REQUESTS;
}

// A provider, key or Gemini model that just failed is skipped for a while
const blockedUntil = new Map<string, number>();
const isBlocked = (key: string) => (blockedUntil.get(key) ?? 0) > Date.now();
const block = (key: string, ms: number) =>
  blockedUntil.set(key, Date.now() + ms);

// Remember recent audio so "Listen again" doesn't use any quota
const CACHE_LIMIT = 40;
const cache = new Map<string, Audio>();

function cacheGet(key: string): Audio | undefined {
  const hit = cache.get(key);
  if (hit) {
    cache.delete(key);
    cache.set(key, hit); // most recently used goes last
  }
  return hit;
}

function cacheSet(key: string, audio: Audio) {
  cache.set(key, audio);
  if (cache.size > CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timed out")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

// Wraps raw 16-bit mono PCM in a WAV header so every browser can play it
function pcmToWav(pcm: Buffer, sampleRate = 24000): Buffer {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

/* --------------------------- Gemini API keys --------------------------- */

// Collects every key from the environment, in any of these forms:
//   GEMINI_API_KEY=...                  (the one the chatbot already uses)
//   GEMINI_API_KEYS=key1,key2,key3      (comma separated list)
//   GEMINI_API_KEY_1 ... GEMINI_API_KEY_10
// Keys only ever live on the server and are never logged.
function getGeminiKeys(): string[] {
  const numbered = Array.from(
    { length: 10 },
    (_, i) => process.env["GEMINI_API_KEY_" + (i + 1)],
  );

  const all = [
    process.env.GEMINI_API_KEY,
    ...(process.env.GEMINI_API_KEYS ?? "").split(","),
    ...numbered,
  ]
    .map((key) => key?.trim())
    .filter((key): key is string => Boolean(key));

  return Array.from(new Set(all));
}

// Moves to the next key on every request so the load is shared evenly
let rotation = 0;

// How long to rest a key/model after Google answered 429 (quota used up)
function quotaCooldownMs(detail: string): number {
  // Daily quota: no point retrying for a few hours
  if (/PerDay/i.test(detail)) return 3 * 60 * 60 * 1000;

  // Google often says exactly how long to wait, e.g. "retryDelay": "34s"
  const seconds = Number(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/.exec(detail)?.[1]);
  if (seconds > 0) return Math.min(Math.ceil(seconds) * 1000 + 5000, 60 * 60 * 1000);

  return 5 * 60 * 1000;
}

/* ----------------------------- providers ----------------------------- */

// Provider 1: Microsoft Edge neural voices (free, no key)
async function synthesizeEdge(text: string): Promise<Audio> {
  const isUrdu = /[\u0600-\u06FF]/.test(text);
  const communicate = new Communicate(text, {
    voice: isUrdu ? EDGE_VOICE_UR : EDGE_VOICE_EN,
  });

  const chunks: Buffer[] = [];
  await withTimeout(
    (async () => {
      for await (const chunk of communicate.stream()) {
        if (chunk.type === "audio" && chunk.data) chunks.push(chunk.data);
      }
    })(),
    7000,
  );

  const data = Buffer.concat(chunks);
  if (data.length === 0) throw new Error("Edge returned no audio");
  return { data, contentType: "audio/mpeg" };
}

// Newer Gemini TTS models take { voice }, older ones { prebuiltVoiceConfig }
function geminiSpeechConfig(model: string) {
  return /gemini-3\.\d/.test(model)
    ? { voiceConfig: { voice: GEMINI_VOICE } }
    : {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: GEMINI_VOICE } },
      };
}

// Provider 2: Gemini TTS. Best model first, and for each model every key in
// rotation. Each key/model pair has its own quota, so when one is used up the
// next pair takes over, and a rested pair is used again once its time is up.
async function synthesizeGemini(text: string): Promise<Audio> {
  const keys = getGeminiKeys();
  if (keys.length === 0) throw new Error("No Gemini API key is set");

  // Start from a different key each time (round robin)
  const start = rotation++ % keys.length;
  const order = keys.map((_, i) => (start + i) % keys.length);

  let lastError = "No Gemini key or model available";

  for (const model of GEMINI_MODELS) {
    for (const keyIndex of order) {
      const keyBlock = "gemini-key:" + keyIndex;
      const pairBlock = "gemini:" + model + ":" + keyIndex;
      if (isBlocked(keyBlock) || isBlocked(pairBlock)) continue;

      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": keys[keyIndex],
            },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text }] }],
              generationConfig: {
                responseModalities: ["AUDIO"],
                speechConfig: geminiSpeechConfig(model),
              },
            }),
            signal: AbortSignal.timeout(20000),
          },
        );

        if (!response.ok) {
          const detail = await response.text().catch(() => "");
          lastError = `${model} (key ${keyIndex + 1}): ${response.status}`;

          if (response.status === 429) {
            // Quota used up on this key for this model
            block(pairBlock, quotaCooldownMs(detail));
          } else if (response.status === 404) {
            // This model doesn't exist (any more) for this key
            block(pairBlock, 60 * 60 * 1000);
          } else if (response.status === 401 || response.status === 403) {
            // Bad, revoked or blocked key: rest the whole key
            block(keyBlock, 60 * 60 * 1000);
          } else if (response.status === 400 && /API key/i.test(detail)) {
            block(keyBlock, 60 * 60 * 1000);
          } else {
            block(pairBlock, 60 * 1000);
          }
          continue;
        }

        const data = await response.json();
        const part = data?.candidates?.[0]?.content?.parts?.find(
          (p: { inlineData?: { data?: string } }) => p?.inlineData?.data,
        );
        const base64: string | undefined = part?.inlineData?.data;
        const mimeType: string = part?.inlineData?.mimeType || "";
        if (!base64) {
          lastError = `${model} (key ${keyIndex + 1}): no audio returned`;
          continue;
        }

        let audio: Buffer = Buffer.from(base64, "base64");
        // Some responses are a complete WAV, others raw PCM that needs a header
        if (audio.subarray(0, 4).toString("ascii") !== "RIFF") {
          const rate = Number(/rate=(\d+)/i.exec(mimeType)?.[1]) || 24000;
          audio = pcmToWav(audio, rate);
        }

        console.log(`[tts] gemini model=${model} key=${keyIndex + 1}/${keys.length}`);
        return { data: audio, contentType: "audio/wav" };
      } catch (error) {
        lastError = `${model} (key ${keyIndex + 1}): ${
          error instanceof Error ? error.message : error
        }`;
        block(pairBlock, 60 * 1000);
      }
    }
  }

  throw new Error(lastError);
}

const PROVIDERS: Record<string, (text: string) => Promise<Audio>> = {
  edge: synthesizeEdge,
  gemini: synthesizeGemini,
};

// Starts the first provider. If it is slow, the next one starts in parallel;
// if it fails, the next one starts at once. The first audio to arrive wins, so
// one slow or broken provider never makes the listener wait.
function synthesizeFirst(
  text: string,
  names: string[],
): Promise<{ audio: Audio; provider: string }> {
  return new Promise((resolve, reject) => {
    const started = new Set<number>();
    const timers: ReturnType<typeof setTimeout>[] = [];
    const errors: string[] = [];
    let settled = false;
    let failed = 0;

    const startAt = (index: number) => {
      if (settled || index >= names.length || started.has(index)) return;
      started.add(index);
      const name = names[index];

      if (index + 1 < names.length) {
        timers.push(setTimeout(() => startAt(index + 1), HEDGE_MS));
      }

      PROVIDERS[name](text).then(
        (audio) => {
          if (settled) return;
          settled = true;
          timers.forEach(clearTimeout);
          resolve({ audio, provider: name });
        },
        (error) => {
          const message = error instanceof Error ? error.message : String(error);
          errors.push(`${name}: ${message}`);
          console.warn(`[tts] ${name} failed:`, message);
          // Rest a failing provider for a while (Edge longer, it is the flaky one)
          block(name, name === "edge" ? 5 * 60 * 1000 : 2 * 60 * 1000);

          failed += 1;
          if (settled) return;
          if (failed >= names.length) {
            settled = true;
            timers.forEach(clearTimeout);
            reject(new Error(errors.join(" | ")));
          } else {
            startAt(index + 1);
          }
        },
      );
    };

    startAt(0);
  });
}

/* ------------------------------- route ------------------------------- */

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let text = "";
  let prefetch = false;
  try {
    const body = await req.json();
    text = typeof body?.text === "string" ? body.text.trim() : "";
    prefetch = body?.prefetch === true;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!text) {
    return NextResponse.json({ error: "No text" }, { status: 400 });
  }
  if (text.length > MAX_CHARS) {
    text = text.slice(0, MAX_CHARS);
  }

  const respond = (audio: Audio, provider: string) =>
    new NextResponse(new Uint8Array(audio.data), {
      status: 200,
      headers: {
        "Content-Type": audio.contentType,
        "Content-Length": String(audio.data.length),
        "Cache-Control": "no-store",
        "X-TTS-Provider": provider,
      },
    });

  const cached = cacheGet(text);
  if (cached) return respond(cached, "cache");

  const available = PROVIDER_ORDER.filter(
    (name) =>
      PROVIDERS[name] &&
      !isBlocked(name) &&
      (!prefetch || FREE_PROVIDERS.has(name)),
  );

  // Nothing to try. A prefetch is optional, so it just gets "no content".
  if (available.length === 0) {
    return prefetch
      ? new NextResponse(null, { status: 204 })
      : NextResponse.json({ error: "TTS unavailable" }, { status: 502 });
  }

  try {
    const { audio, provider } = await synthesizeFirst(text, available);
    cacheSet(text, audio);
    console.log(
      `[tts] provider=${provider} chars=${text.length}${prefetch ? " (prefetch)" : ""}`,
    );
    return respond(audio, provider);
  } catch {
    // Every provider failed: the chatbot will use the browser voice instead
    return prefetch
      ? new NextResponse(null, { status: 204 })
      : NextResponse.json({ error: "TTS unavailable" }, { status: 502 });
  }
}
