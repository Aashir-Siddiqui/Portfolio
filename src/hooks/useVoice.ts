"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* -------------------------------------------------------------------------- */
/*  Speech to text (microphone)                                                */
/*  Uses the browser's Web Speech API. Supported in Chrome, Edge and Safari.   */
/*  Not available in Firefox, so the UI simply hides the mic there.            */
/* -------------------------------------------------------------------------- */

type RecognitionResultLike = {
  isFinal: boolean;
  [index: number]: { transcript: string };
};

interface RecognitionEventLike {
  resultIndex: number;
  results: { length: number; [index: number]: RecognitionResultLike };
}

interface RecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onresult: ((event: RecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type RecognitionConstructor = new () => RecognitionLike;

function getRecognitionConstructor(): RecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const RECOGNITION_ERRORS: Record<string, string> = {
  "not-allowed":
    "Microphone access is blocked. Allow it in your browser settings to use voice.",
  "service-not-allowed":
    "Microphone access is blocked. Allow it in your browser settings to use voice.",
  "no-speech": "I didn't catch that. Please try again.",
  "audio-capture": "No microphone was found on this device.",
  network: "Voice input needs an internet connection.",
};

interface UseSpeechRecognitionOptions {
  lang: string;
  onFinal: (text: string) => void;
  onError?: (message: string) => void;
}

export function useSpeechRecognition({
  lang,
  onFinal,
  onError,
}: UseSpeechRecognitionOptions) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");

  const recognitionRef = useRef<RecognitionLike | null>(null);
  const finalTextRef = useRef("");
  const liveTextRef = useRef("");
  const discardRef = useRef(false);

  // Always call the latest callbacks without re-creating the recognizer
  const handlersRef = useRef({ onFinal, onError });
  useEffect(() => {
    handlersRef.current = { onFinal, onError };
  });

  useEffect(() => {
    setSupported(getRecognitionConstructor() !== null);
  }, []);

  const start = useCallback(() => {
    const Recognition = getRecognitionConstructor();
    if (!Recognition || recognitionRef.current) return;

    const recognition = new Recognition();
    recognition.lang = lang;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    finalTextRef.current = "";
    liveTextRef.current = "";
    discardRef.current = false;
    setTranscript("");

    recognition.onstart = () => setListening(true);

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTextRef.current += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }
      const live = (finalTextRef.current + interim).trim();
      liveTextRef.current = live;
      setTranscript(live);
    };

    recognition.onerror = (event) => {
      if (event.error === "aborted") return;
      const message = RECOGNITION_ERRORS[event.error];
      if (message) handlersRef.current.onError?.(message);
    };

    recognition.onend = () => {
      const text = (finalTextRef.current || liveTextRef.current).trim();
      const discard = discardRef.current;

      recognitionRef.current = null;
      setListening(false);
      setTranscript("");

      if (text && !discard) handlersRef.current.onFinal(text);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
    }
  }, [lang]);

  // Stop and send what was captured
  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  // Stop and throw the captured speech away
  const abort = useCallback(() => {
    discardRef.current = true;
    recognitionRef.current?.abort();
  }, []);

  useEffect(() => {
    return () => {
      discardRef.current = true;
      recognitionRef.current?.abort();
    };
  }, []);

  return { supported, listening, transcript, start, stop, abort };
}

/* -------------------------------------------------------------------------- */
/*  Text to speech (read replies aloud)                                        */
/*                                                                             */
/*  Replies are spoken by a server-generated male voice (/api/tts), so the     */
/*  voice is identical on every phone and laptop. If that is unavailable       */
/*  (no API key, quota, offline) the browser's own voices are used instead.    */
/* -------------------------------------------------------------------------- */

// Turns a markdown reply into clean text that sounds natural when spoken
function toSpeakableText(markdown: string): string {
  const lines = markdown
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // [text](url) -> text
    .replace(/https?:\/\/\S+/g, "link")
    .replace(
      /([\w.+-]+)@([\w-]+)\.([\w.]+)/g,
      (_match, user: string, domain: string, tld: string) =>
        user + " at " + domain + " dot " + tld.replace(/\./g, " dot "),
    )
    .replace(/[*_`#>]/g, "")
    .replace(/[\uD83C-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF\uFE0F]/g, "") // emoji
    .replace(/&/g, " and ")
    .split("\n")
    .map((line) => line.replace(/^\s*(?:[-\u2022]|\d+\.)\s*/, "").trim())
    .filter(Boolean)
    .map((line) => (/[.!?:]$/.test(line) ? line : line + "."));

  return lines.join(" ").replace(/\s+/g, " ").trim();
}

// Browsers cut long utterances short, so speak a sentence or two at a time
function splitIntoChunks(text: string, max = 180): string[] {
  const sentences = text.match(/[^.!?]+[.!?]*\s*/g) ?? [text];
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if (current && (current + sentence).length > max) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current += sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());

  return chunks;
}

// Keeps a long reply within what the server voice accepts, ending on a sentence
function limitForCloud(text: string, max = 1100): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(
    cut.lastIndexOf(". "),
    cut.lastIndexOf("! "),
    cut.lastIndexOf("? "),
  );
  return (end > max * 0.5 ? cut.slice(0, end + 1) : cut).trim();
}

// Splits a reply into short pieces for the server voice. The first piece is
// small so audio starts quickly; the rest is generated while it plays.
function splitForCloud(text: string, firstMax = 70, max = 140): string[] {
  // A very long sentence is split at commas so no piece is slow to generate
  const sentences = (text.match(/[^.!?]+[.!?]*\s*/g) ?? [text]).flatMap(
    (sentence) =>
      sentence.length > max ? sentence.split(/(?<=,)\s+/) : [sentence],
  );

  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    const limit = chunks.length === 0 ? firstMax : max;
    if (current && (current + " " + sentence).length > limit) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current += (current ? " " : "") + sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());

  return chunks;
}

const AUDIO_CACHE_LIMIT = 24;

// Voice names are matched by name, since browsers don't expose a gender field.
// Female names are checked first because "female" also contains "male".
// (Only used for the browser fallback.)
const FEMALE_VOICE_HINT =
  /(female|zira|hazel|susan|aria|jenny|samantha|karen|moira|tessa|victoria|allison|ava|fiona|veena|emma|sonia|libby|michelle|ana|hedda|heera|catherine|natasha|clara|nova|siri|kate|serena|sara|uzma|google us english)/i;
const MALE_VOICE_HINT =
  /(male|guy|ryan|davis|christopher|eric|roger|brian|andrew|steffan|william|thomas|george|daniel|alex|aaron|arthur|fred|david|mark|james|ravi|prabhat|rishi|oliver|gordon|rocko|reed|diego|asad|hemant)/i;

// Picks a male-sounding voice when one exists on this device, preferring natural ones
function pickVoice(
  voices: SpeechSynthesisVoice[],
  lang: string,
): { voice?: SpeechSynthesisVoice; male: boolean } {
  const prefix = lang.slice(0, 2).toLowerCase();
  const candidates = voices.filter((v) =>
    v.lang.toLowerCase().startsWith(prefix),
  );
  if (candidates.length === 0) return { male: false };

  // Android's Google voices are named by code (e.g. "en-us-x-iom-local") and
  // carry no gender word, so the well-known variants are matched by code.
  // Best effort: a voice that matches neither list is treated as unknown.
  const ANDROID_MALE = /-x-(iol|iom|tpd|gbb|gbd|rjs)\b/i;
  const ANDROID_FEMALE = /-x-(iob|iog|sfg|tpc|tpf|gba|gbc)\b/i;
  const label = (voice: SpeechSynthesisVoice) =>
    voice.name + " " + voice.voiceURI;

  const isFemale = (voice: SpeechSynthesisVoice) =>
    FEMALE_VOICE_HINT.test(voice.name) || ANDROID_FEMALE.test(label(voice));
  const isMale = (voice: SpeechSynthesisVoice) =>
    !isFemale(voice) &&
    (MALE_VOICE_HINT.test(voice.name) || ANDROID_MALE.test(label(voice)));

  const score = (voice: SpeechSynthesisVoice) => {
    let points = 0;
    if (isMale(voice)) points += 6;
    if (isFemale(voice)) points -= 8;
    if (/natural|online|neural/i.test(voice.name)) points += 2;
    // Android reports "en_US" (underscore), desktop browsers "en-US"
    if (voice.lang.toLowerCase().replace("_", "-") === lang.toLowerCase())
      points += 1;
    return points;
  };

  const best = [...candidates].sort((a, b) => score(b) - score(a))[0];
  return { voice: best, male: isMale(best) };
}

// A tiny silent clip, played once from a tap so mobile browsers (iOS Safari
// especially) allow the audio element to play replies that arrive later.
const SILENT_WAV =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==";

export function useSpeechSynthesis() {
  const [supported, setSupported] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const tokenRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const primedRef = useRef(false);
  const cloudDisabledRef = useRef(false);
  // Audio already received (keyed by the exact text), so repeats are instant
  const audioCacheRef = useRef(new Map<string, Blob>());
  const prefetchingRef = useRef(new Set<string>());

  const hasBrowserTts = () =>
    typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const browserTts = "speechSynthesis" in window;
    setSupported(browserTts || typeof Audio !== "undefined");

    let cleanupVoices: (() => void) | undefined;
    if (browserTts) {
      const synth = window.speechSynthesis;
      const loadVoices = () => {
        const list = synth.getVoices();
        if (list.length) voicesRef.current = list;
      };
      loadVoices();
      synth.addEventListener("voiceschanged", loadVoices);
      cleanupVoices = () => {
        synth.removeEventListener("voiceschanged", loadVoices);
        synth.cancel();
      };
    }

    return () => {
      cleanupVoices?.();
      abortRef.current?.abort();
      audioRef.current?.pause();
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    };
  }, []);

  const releaseAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    if (typeof window === "undefined") return;
    tokenRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    releaseAudio();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeakingId(null);
  }, [releaseAudio]);

  // Browser voices: the fallback when the server voice is not available
  const speakInBrowser = useCallback(
    (id: string, text: string, token: number) => {
      if (!hasBrowserTts()) {
        if (token === tokenRef.current) setSpeakingId(null);
        return;
      }

      const synth = window.speechSynthesis;
      synth.cancel();

      // Phones (iOS Safari especially) often have no voice list at page load and
      // never fire "voiceschanged", so read it again right before speaking.
      const freshVoices = synth.getVoices();
      if (freshVoices.length) voicesRef.current = freshVoices;

      const lang = /[\u0600-\u06FF]/.test(text) ? "ur-PK" : "en-US";
      const { voice, male } = pickVoice(voicesRef.current, lang);
      const chunks = splitIntoChunks(text);

      setSpeakingId(id);

      chunks.forEach((chunk, index) => {
        const utterance = new SpeechSynthesisUtterance(chunk);
        if (voice) {
          utterance.voice = voice;
          utterance.lang = voice.lang;
        } else {
          utterance.lang = lang;
        }
        // No confirmed male voice on this device: speak lower and a bit slower
        // so it sounds as deep as the device's voice allows.
        const confirmedMale = Boolean(voice && male);
        utterance.rate = confirmedMale ? 0.98 : 0.94;
        utterance.pitch = confirmedMale ? 1 : 0.6;

        utterance.onend = () => {
          if (token === tokenRef.current && index === chunks.length - 1) {
            setSpeakingId(null);
          }
        };
        utterance.onerror = () => {
          if (token === tokenRef.current) setSpeakingId(null);
        };

        synth.speak(utterance);
      });
    },
    [],
  );

  // Asks the server for one piece of speech. A "prefetch" request only uses the
  // free voice and answers 204 when nothing was prepared. Null means it failed.
  const requestAudio = useCallback(
    async (
      text: string,
      prefetch: boolean,
      signal?: AbortSignal,
    ): Promise<Blob | null> => {
      const cache = audioCacheRef.current;
      const cached = cache.get(text);
      if (cached) {
        cache.delete(text);
        cache.set(text, cached); // most recently used goes last
        return cached;
      }

      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, prefetch }),
        signal,
      });

      // 503 = server voice is not configured: stop trying for this session
      if (response.status === 503) cloudDisabledRef.current = true;
      if (!response.ok || response.status === 204) return null;

      const blob = await response.blob();
      cache.set(text, blob);
      if (cache.size > AUDIO_CACHE_LIMIT) {
        const oldest = cache.keys().next().value;
        if (oldest !== undefined) cache.delete(oldest);
      }
      return blob;
    },
    [],
  );

  // Plays one piece of audio and resolves when it has finished
  const playBlob = useCallback(
    (blob: Blob) =>
      new Promise<void>((resolve, reject) => {
        const audio = audioRef.current ?? new Audio();
        audioRef.current = audio;

        const previousUrl = audioUrlRef.current;
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;

        audio.onended = () => resolve();
        audio.onerror = () => reject(new Error("Audio playback failed"));
        audio.src = url;
        if (previousUrl) URL.revokeObjectURL(previousUrl);
        audio.play().catch(reject);
      }),
    [],
  );

  // Server voice: same male voice everywhere. The reply is cut into short pieces;
  // the first one starts playing as soon as it is ready while the next ones are
  // generated in the background. Resolves false when nothing could be played.
  const playFromServer = useCallback(
    async (text: string, token: number, id: string): Promise<boolean> => {
      const chunks = splitForCloud(limitForCloud(text));
      if (chunks.length === 0) return false;

      const controller = new AbortController();
      abortRef.current = controller;

      // At most two pieces are generated at the same time
      const results: (Promise<Blob | null> | undefined)[] = [];
      let running = 0;
      const ensure = (index: number): Promise<Blob | null> => {
        const existing = results[index];
        if (existing) return existing;
        running += 1;
        const request = requestAudio(chunks[index], false, controller.signal)
          .catch(() => null)
          .finally(() => {
            running -= 1;
            fill();
          });
        results[index] = request;
        return request;
      };
      const fill = () => {
        for (let i = 0; i < chunks.length && running < 2; i++) ensure(i);
      };
      fill();

      let played = 0;
      try {
        for (let i = 0; i < chunks.length; i++) {
          const blob = await ensure(i);
          if (token !== tokenRef.current) return true; // stopped or replaced

          if (!blob) {
            // Nothing played yet: let the caller use the browser voice.
            // Otherwise speak only the rest with the browser voice.
            if (played === 0) return false;
            speakInBrowser(id, chunks.slice(i).join(" "), token);
            return true;
          }

          await playBlob(blob);
          played = i + 1;
          if (token !== tokenRef.current) return true;
        }

        setSpeakingId(null);
        return true;
      } catch (error) {
        if (token !== tokenRef.current) return true;
        if ((error as Error)?.name === "AbortError") return true;
        if (played === 0) return false;
        speakInBrowser(id, chunks.slice(played).join(" "), token);
        return true;
      }
    },
    [requestAudio, playBlob, speakInBrowser],
  );

  // Gets the first piece of a reply ready in the background, so "Listen" can
  // start at once. Only ever uses the free voice, so it costs no Gemini quota.
  const prefetch = useCallback(
    (markdown: string) => {
      if (!supported || cloudDisabledRef.current) return;
      if (typeof Audio === "undefined") return;

      const text = toSpeakableText(markdown);
      if (!text) return;

      const first = splitForCloud(limitForCloud(text))[0];
      if (!first) return;
      if (audioCacheRef.current.has(first)) return;
      if (prefetchingRef.current.has(first)) return;

      prefetchingRef.current.add(first);
      void requestAudio(first, true)
        .catch(() => null)
        .finally(() => prefetchingRef.current.delete(first));
    },
    [supported, requestAudio],
  );

  // Plays a silent clip so mobile browsers allow later audio playback
  const primeAudio = useCallback(() => {
    if (typeof Audio === "undefined" || primedRef.current) return;
    primedRef.current = true;
    try {
      const audio = audioRef.current ?? new Audio();
      audioRef.current = audio;
      audio.src = SILENT_WAV;
      audio.play().catch(() => {
        primedRef.current = false;
      });
    } catch {
      primedRef.current = false;
    }
  }, []);

  const speak = useCallback(
    (id: string, markdown: string) => {
      if (!supported) return;

      const text = toSpeakableText(markdown);
      if (!text) return;

      // Stop anything that is playing, then start a new request
      abortRef.current?.abort();
      releaseAudio();
      if (hasBrowserTts()) window.speechSynthesis.cancel();
      const token = ++tokenRef.current;

      setSpeakingId(id);
      primeAudio();

      if (cloudDisabledRef.current || typeof Audio === "undefined") {
        speakInBrowser(id, text, token);
        return;
      }

      void playFromServer(text, token, id).then((played) => {
        if (!played && token === tokenRef.current) {
          speakInBrowser(id, text, token);
        }
      });
    },
    [supported, releaseAudio, primeAudio, playFromServer, speakInBrowser],
  );

  // Mobile browsers only allow audio that starts from a tap. Calling this inside
  // a tap handler "unlocks" it so replies that arrive later can still be spoken.
  const unlock = useCallback(() => {
    if (!supported) return;
    primeAudio();
    if (!hasBrowserTts()) return;
    try {
      const utterance = new SpeechSynthesisUtterance("");
      utterance.volume = 0;
      window.speechSynthesis.speak(utterance);
      const list = window.speechSynthesis.getVoices();
      if (list.length) voicesRef.current = list;
    } catch {
      // ignore
    }
  }, [supported, primeAudio]);

  return { supported, speakingId, speak, stop, unlock, prefetch };
}
