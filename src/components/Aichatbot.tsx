"use client";

import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  X,
  Send,
  Loader2,
  RotateCcw,
  BotMessageSquare,
  Bot,
  CodeXml,
  FolderOpen,
  Layers,
  Cpu,
  Mail,
  FileText,
  GraduationCap,
  ArrowUpRight,
  Mic,
  Volume2,
  VolumeX,
  type LucideIcon,
} from "lucide-react";
import ShinyText from "./lightswind/shiny-text";
import { useSpeechRecognition, useSpeechSynthesis } from "@/hooks/useVoice";
import posthog from "posthog-js";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! 👋 I'm Aashir's AI assistant. Ask me about his **skills**, **projects**, **experience**, **education**, or **services**, or how to get in touch.",
  timestamp: new Date(),
};

const QUICK_QUESTIONS: { text: string; icon: LucideIcon }[] = [
  { text: "What does Aashir specialize in?", icon: CodeXml },
  { text: "Which projects has he built?", icon: FolderOpen },
  { text: "What services does he offer?", icon: Layers },
  { text: "Tell me about his AI experience", icon: Cpu },
  { text: "What is his education?", icon: GraduationCap },
  { text: "How can I hire him?", icon: Mail },
  { text: "Where can I download his CV?", icon: FileText },
];

// Short lines that rotate under the greeting in the welcome bubble after a refresh
const NUDGE_MESSAGES = [
  "Ask me anything",
  "See Aashir's projects",
  "Need a developer?",
  "Have a question?",
];

// Rate limit (client side)
const MESSAGE_LIMIT = 30;
const COOLDOWN_MINUTES = 30;
const STORAGE_KEY = "chatbot_rate_limit";
const VOICE_KEY = "chatbot_voice";

type VoiceLang = "en-US" | "ur-PK";

// Lets the model's "•" bullets render as proper markdown lists
const normalizeMarkdown = (text: string) =>
  text.replace(/^[ \t]*•[ \t]*/gm, "- ");

// Chatbot avatar (the assistant, not Aashir). Plain icon by default; with
// `filled` it sits in a round primary-colored background (header + welcome).
function AashirAvatar({
  className = "",
  filled = false,
}: {
  className?: string;
  filled?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={
        "flex shrink-0 items-center justify-center " +
        (filled
          ? "rounded-full bg-primary p-2 w-10 h-10 text-background "
          : "text-primary ") +
        className
      }
    >
      <Bot className="h-full w-full" strokeWidth={1.75} />
    </span>
  );
}

// Small animated equalizer, used while listening or speaking
function VoiceBars({ className = "h-4" }: { className?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <span
      aria-hidden="true"
      className={"flex items-center gap-[2px] " + className}
    >
      {[0.55, 1, 0.7, 0.9].map((peak, i) => (
        <motion.span
          key={i}
          className="block h-full w-[3px] rounded-full bg-current"
          animate={
            reduceMotion ? { scaleY: 0.6 } : { scaleY: [0.3, peak, 0.3] }
          }
          transition={{
            duration: 0.9 + i * 0.1,
            ease: "easeInOut",
            repeat: Infinity,
            delay: i * 0.12,
          }}
        />
      ))}
    </span>
  );
}

// A hand that waves forever
function WavingHand() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.span
      aria-hidden="true"
      className="inline-block"
      style={{ transformOrigin: "70% 70%" }}
      animate={
        reduceMotion ? undefined : { rotate: [0, 14, -8, 14, -4, 10, 0] }
      }
      transition={{
        duration: 2.1,
        ease: "easeInOut",
        repeat: Infinity,
        repeatDelay: 0.9,
      }}
    >
      👋
    </motion.span>
  );
}

// Welcome message with a hand that waves forever
function WelcomeGreeting() {
  return (
    <p>
      Hi! <WavingHand /> I&apos;m Aashir&apos;s AI assistant. Ask me about his{" "}
      <strong className="font-semibold text-foreground">skills</strong>,{" "}
      <strong className="font-semibold text-foreground">projects</strong>,{" "}
      <strong className="font-semibold text-foreground">experience</strong>,{" "}
      <strong className="font-semibold text-foreground">education</strong>, or{" "}
      <strong className="font-semibold text-foreground">services</strong>, or
      how to get in touch.
    </p>
  );
}

// Welcome bubble above the chat button after every refresh. Click it to open
// the chat, or dismiss it with the small close button.
function WelcomeBubble({
  onOpen,
  onDismiss,
}: {
  onOpen: () => void;
  onDismiss: () => void;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % NUDGE_MESSAGES.length),
      2800,
    );
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.94, transition: { duration: 0.2 } }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      style={{ transformOrigin: "bottom right" }}
      className="absolute bottom-full right-0 mb-4 w-[min(17.5rem,calc(100vw-2.5rem))]"
    >
      <div className="glass relative rounded-2xl shadow-none">
        <button
          type="button"
          onClick={onOpen}
          aria-label="Open chat with Aashir's assistant"
          className="flex w-full cursor-pointer items-center gap-3 rounded-2xl p-3.5 pr-10 text-left"
        >
          <AashirAvatar className="h-11 w-11" filled />
          <span className="block min-w-0">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
              Aashir&apos;s Assistant <WavingHand />
            </span>
            <span className="relative mt-0.5 block h-5 overflow-hidden text-[13px] text-muted">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={index}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="block truncate"
                >
                  {NUDGE_MESSAGES[index]}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss welcome message"
          className="absolute right-2 top-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.div>
  );
}

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messageCount, setMessageCount] = useState(0);
  const [resetTime, setResetTime] = useState<Date | null>(null);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [remainingTime, setRemainingTime] = useState("");
  const [showNudge, setShowNudge] = useState(false);

  // Voice: microphone input and spoken replies
  const [voiceLang, setVoiceLang] = useState<VoiceLang>("en-US");
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const speakNextRef = useRef(false);

  const speech = useSpeechSynthesis();
  const recognition = useSpeechRecognition({
    lang: voiceLang,
    onFinal: (text) => {
      speakNextRef.current = true; // a spoken question gets a spoken answer
      handleSend(text.slice(0, 500));
    },
    onError: (message) => setVoiceError(message),
  });
  const { stop: stopSpeaking, unlock: unlockSpeech } = speech;
  const { abort: abortListening } = recognition;

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nudgeShownRef = useRef(false);

  // Remember the voice settings
  useEffect(() => {
    try {
      const stored = localStorage.getItem(VOICE_KEY);
      if (!stored) return;
      const data = JSON.parse(stored);
      if (data.lang === "en-US" || data.lang === "ur-PK") {
        setVoiceLang(data.lang);
      }
      if (typeof data.autoSpeak === "boolean") setAutoSpeak(data.autoSpeak);
    } catch {
      // ignore corrupt data
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        VOICE_KEY,
        JSON.stringify({ lang: voiceLang, autoSpeak }),
      );
    } catch {
      // ignore
    }
  }, [voiceLang, autoSpeak]);

  // Analytics: chat window opened
  useEffect(() => {
    if (isOpen) posthog.capture("chatbot_opened");
  }, [isOpen]);

  // Never keep the mic or speaker running after the chat closes
  useEffect(() => {
    if (!isOpen) {
      abortListening();
      stopSpeaking();
    }
  }, [isOpen, abortListening, stopSpeaking]);

  // Voice errors fade away on their own
  useEffect(() => {
    if (!voiceError) return;
    const timer = setTimeout(() => setVoiceError(null), 5000);
    return () => clearTimeout(timer);
  }, [voiceError]);

  // After every refresh: slide the label out next to the button, then tuck it away
  useEffect(() => {
    if (isOpen) {
      setShowNudge(false);
      return;
    }
    if (nudgeShownRef.current) return;

    const show = setTimeout(() => {
      nudgeShownRef.current = true;
      setShowNudge(true);
    }, 1200);
    const hide = setTimeout(() => setShowNudge(false), 1200 + 9500);

    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [isOpen]);

  // Load rate limit data on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return;
      const data = JSON.parse(stored);
      const resetDate = new Date(data.resetTime);
      if (new Date() < resetDate) {
        setMessageCount(data.count);
        setResetTime(resetDate);
        if (data.count >= MESSAGE_LIMIT) setIsRateLimited(true);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  // Countdown while rate limited
  useEffect(() => {
    if (!isRateLimited || !resetTime) return;

    const tick = () => {
      const diff = resetTime.getTime() - Date.now();
      if (diff <= 0) {
        setIsRateLimited(false);
        setMessageCount(0);
        setResetTime(null);
        setRemainingTime("");
        localStorage.removeItem(STORAGE_KEY);
        return;
      }
      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setRemainingTime(`${minutes}m ${seconds}s`);
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [isRateLimited, resetTime]);

  // Keep the latest message in view
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, isOpen]);

  // Full-screen on small devices: lock page scroll while open, focus only on desktop
  useEffect(() => {
    if (!isOpen) return;

    const isSmall = window.matchMedia("(max-width: 639px)").matches;
    const previousOverflow = document.body.style.overflow;
    if (isSmall) {
      document.body.style.overflow = "hidden";
    } else {
      setTimeout(() => inputRef.current?.focus(), 150);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const saveRateLimitData = (count: number, reset: Date) => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ count, resetTime: reset.toISOString() }),
    );
  };

  const pushAssistant = (
    content: string,
    options?: { speak?: boolean; prefetch?: boolean },
  ) => {
    const id = `${Date.now()}-a`;
    setMessages((prev) => [
      ...prev,
      { id, role: "assistant", content, timestamp: new Date() },
    ]);
    if (options?.speak) speech.speak(id, content);
    // Otherwise get the first part of the voice ready, so "Listen" starts at once
    else if (options?.prefetch) speech.prefetch(content);
  };

  const handleSend = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || isLoading) return;

    // Speak the reply if the question was spoken, or if voice replies are on
    const shouldSpeak = speakNextRef.current || autoSpeak;
    speakNextRef.current = false;

    if (isRateLimited) {
      pushAssistant(
        `⚠️ You've reached the message limit (${MESSAGE_LIMIT} messages). Please try again in **${remainingTime}**.`,
      );
      return;
    }

    // Rate limit bookkeeping
    const newCount = messageCount + 1;
    setMessageCount(newCount);
    let currentResetTime = resetTime;
    if (!currentResetTime) {
      currentResetTime = new Date(Date.now() + COOLDOWN_MINUTES * 60 * 1000);
      setResetTime(currentResetTime);
    }
    saveRateLimitData(newCount, currentResetTime);
    if (newCount >= MESSAGE_LIMIT) setIsRateLimited(true);

    // Analytics: only the language and how it was sent, never the message text
    posthog.capture("chatbot_message_sent", {
      lang: voiceLang,
      via: textOverride ? "suggestion_or_voice" : "typed",
      message_number: newCount,
    });

    // Recent turns (without the welcome message) so follow-ups make sense
    const history = messages
      .filter((m) => m.id !== "welcome")
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    const userMessage: Message = {
      id: `${Date.now()}-u`,
      role: "user",
      content: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history, lang: voiceLang }),
      });
      const data = await response.json();
      pushAssistant(
        data.message || "Sorry, I couldn't process that. Please try again.",
        { speak: shouldSpeak, prefetch: true },
      );
    } catch (error) {
      console.error("Chat error:", error);
      pushAssistant(
        "Oops! Something went wrong. Please try again or contact Aashir directly.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const resetChat = () => {
    if (isLoading) return;
    stopSpeaking();
    setMessages([{ ...WELCOME_MESSAGE, timestamp: new Date() }]);
    setInput("");
  };

  // Tap once to start talking, tap again to finish and send
  const toggleMic = () => {
    if (recognition.listening) {
      recognition.stop();
      return;
    }
    if (isLoading || isRateLimited) return;
    setVoiceError(null);
    stopSpeaking();
    unlockSpeech();
    setInput("");
    recognition.start();
  };

  const messagesLeft = MESSAGE_LIMIT - messageCount;
  const showSuggestions = messages.length === 1 && !isLoading;

  return (
    <MotionConfig reducedMotion="user">
      {/* Floating button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="chat-fab"
            initial={{ opacity: 0, scale: 0.6, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }}
            className="font-roobert fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-5 z-50 sm:bottom-6 sm:right-6"
          >
            {/* Welcome bubble (shows after every refresh) */}
            <AnimatePresence>
              {showNudge && (
                <WelcomeBubble
                  onOpen={() => setIsOpen(true)}
                  onDismiss={() => setShowNudge(false)}
                />
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="group relative block h-14 w-14 cursor-pointer rounded-full"
              aria-label="Chat with Aashir's assistant"
            >
              {/* Breathing halo: opens, then closes. No fading wave. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300 group-hover:opacity-0 motion-reduce:hidden"
              >
                <motion.span
                  className="absolute inset-0 rounded-full border border-primary/40 bg-primary/20"
                  animate={{ scale: [1, 1.28, 1], opacity: [0.7, 0.35, 0.7] }}
                  transition={{
                    duration: 2.6,
                    ease: "easeInOut",
                    repeat: Infinity,
                  }}
                />
              </span>
              <span className="relative flex h-full w-full items-center justify-center rounded-full bg-primary text-background transition-all duration-300 group-hover:scale-110 group-hover:bg-primary-hover group-active:scale-95">
                <BotMessageSquare className="h-6 w-6" />
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat window: full screen on small devices, floating card from sm up */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chat-window"
            role="dialog"
            aria-label="Chat with Aashir's assistant"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="font-roobert fixed inset-0 z-[60] flex h-dvh w-full flex-col overflow-hidden bg-background/85 backdrop-blur-2xl sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(680px,calc(100dvh-3rem))] sm:w-[420px] sm:rounded-3xl sm:border sm:border-primary/25 sm:shadow-2xl"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border/60 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-3">
              <div className="flex min-w-0 items-center gap-3">
                <AashirAvatar filled />
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold leading-tight text-foreground">
                    Aashir&apos;s Assistant
                  </h3>
                  <p className="truncate text-xs text-muted">
                    {isLoading ? "Typing…" : "AI assistant · Ask about Aashir"}
                  </p>
                </div>
              </div>

              <div className="flex flex-shrink-0 items-center gap-1">
                {speech.supported && (
                  <button
                    onClick={() => {
                      unlockSpeech();
                      if (autoSpeak) stopSpeaking();
                      setAutoSpeak((value) => !value);
                    }}
                    aria-pressed={autoSpeak}
                    aria-label={
                      autoSpeak
                        ? "Turn off voice replies"
                        : "Turn on voice replies"
                    }
                    title={
                      autoSpeak ? "Voice replies: on" : "Voice replies: off"
                    }
                    className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 hover:bg-surface ${
                      autoSpeak
                        ? "bg-primary/10 text-primary"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={autoSpeak ? "on" : "off"}
                        initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        exit={{ opacity: 0, scale: 0.6, rotate: 20 }}
                        transition={{ duration: 0.16 }}
                        className="flex"
                      >
                        {autoSpeak ? (
                          <Volume2 className="h-4 w-4" />
                        ) : (
                          <VolumeX className="h-4 w-4" />
                        )}
                      </motion.span>
                    </AnimatePresence>
                  </button>
                )}
                <button
                  onClick={resetChat}
                  disabled={isLoading || messages.length === 1}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Start a new chat"
                  title="New chat"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-foreground sm:h-9 sm:w-9"
                  aria-label="Close chat"
                >
                  <X className="h-5 w-5 sm:h-4 sm:w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              role="log"
              aria-live="polite"
              className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start gap-2.5 ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <AashirAvatar className="h-7 w-7 self-start" />
                  )}

                  <div
                    className={`flex max-w-[85%] flex-col ${
                      message.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      dir="auto"
                      className={`px-3.5 py-2.5 text-sm leading-relaxed ${
                        message.role === "user"
                          ? "rounded-2xl rounded-tr-md bg-primary text-background"
                          : "rounded-2xl rounded-tl-md glass border text-foreground"
                      }`}
                    >
                      {message.id === "welcome" ? (
                        <WelcomeGreeting />
                      ) : message.role === "assistant" ? (
                        <ReactMarkdown
                          components={{
                            p: ({ children }) => (
                              <p className="my-1.5 first:mt-0 last:mb-0">
                                {children}
                              </p>
                            ),
                            ul: ({ children }) => (
                              <ul className="my-2 list-disc space-y-1 ps-5 marker:text-primary">
                                {children}
                              </ul>
                            ),
                            ol: ({ children }) => (
                              <ol className="my-2 list-decimal space-y-1 ps-5 marker:text-primary">
                                {children}
                              </ol>
                            ),
                            strong: ({ children }) => (
                              <strong className="font-semibold text-foreground">
                                {children}
                              </strong>
                            ),
                            a: ({ href, children }) => (
                              <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="break-all text-primary underline-offset-2 hover:underline"
                              >
                                {children}
                              </a>
                            ),
                          }}
                        >
                          {normalizeMarkdown(message.content)}
                        </ReactMarkdown>
                      ) : (
                        <p className="whitespace-pre-wrap break-words">
                          {message.content}
                        </p>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 px-1">
                      <span className="text-[10px] text-muted/70">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      {message.role === "assistant" && speech.supported && (
                        <button
                          type="button"
                          onClick={() =>
                            speech.speakingId === message.id
                              ? stopSpeaking()
                              : speech.speak(message.id, message.content)
                          }
                          aria-label={
                            speech.speakingId === message.id
                              ? "Stop speaking"
                              : "Listen to this reply"
                          }
                          className={`flex min-w-[3.5rem] cursor-pointer items-center justify-center rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors duration-300 hover:bg-primary/10 hover:text-primary ${
                            speech.speakingId === message.id
                              ? "bg-primary/10 text-primary"
                              : "text-muted"
                          }`}
                        >
                          {/* Listen and Stop cross-fade instead of snapping */}
                          <AnimatePresence mode="wait" initial={false}>
                            {speech.speakingId === message.id ? (
                              <motion.span
                                key="stop"
                                initial={{ opacity: 0, scale: 0.85 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.85 }}
                                transition={{ duration: 0.16, ease: "easeOut" }}
                                className="flex items-center gap-1"
                              >
                                <VoiceBars className="h-2.5" />
                                Stop
                              </motion.span>
                            ) : (
                              <motion.span
                                key="listen"
                                initial={{ opacity: 0, scale: 0.85 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.85 }}
                                transition={{ duration: 0.16, ease: "easeOut" }}
                                className="flex items-center gap-1"
                              >
                                <Volume2 className="h-3 w-3" />
                                Listen
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isLoading && (
                <div className="flex items-start gap-2.5">
                  <AashirAvatar className="h-7 w-7 self-start" />
                  <div className="flex items-center gap-1 rounded-2xl rounded-tl-md glass border px-4 py-3.5">
                    {[0, 150, 300].map((delay) => (
                      <span
                        key={delay}
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/70"
                        style={{ animationDelay: `${delay}ms` }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Suggested questions */}
              {showSuggestions && (
                <div className="pl-[2.625rem]">
                  <p className="mb-2.5 text-[11px] font-medium uppercase tracking-wider text-muted">
                    Try asking
                  </p>
                  <div className="flex flex-col gap-2">
                    {QUICK_QUESTIONS.map(({ text, icon: QuestionIcon }, i) => (
                      <motion.button
                        key={text}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.35,
                          delay: 0.15 + i * 0.06,
                          ease: "easeOut",
                        }}
                        onClick={() => handleSend(text)}
                        disabled={isRateLimited}
                        className="group flex w-full cursor-pointer items-center gap-3 rounded-full glass border py-1.5 pl-1.5 pr-4 text-left text-sm text-foreground transition-colors duration-200 hover:border-primary/60 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-background">
                          <QuestionIcon
                            className="h-4 w-4"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </span>
                        <span className="min-w-0 flex-1 truncate">{text}</span>
                        <ArrowUpRight
                          className="h-4 w-4 flex-shrink-0 text-muted transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                          aria-hidden="true"
                        />
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <div className="shrink-0 border-t border-border/60 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-4 sm:pb-3">
              {isRateLimited ? (
                <div className="mb-3 rounded-xl glass border px-3 py-2.5 text-xs text-muted">
                  Message limit reached ({MESSAGE_LIMIT} messages). Try again in{" "}
                  <span className="font-medium text-foreground">
                    {remainingTime}
                  </span>
                  .
                </div>
              ) : (
                messageCount > 0 &&
                messagesLeft <= 10 && (
                  <p className="mb-2 text-right text-[11px] font-medium text-primary">
                    {messagesLeft} messages left
                  </p>
                )
              )}

              {/* Voice status: listening hint or a friendly error */}
              <AnimatePresence initial={false}>
                {(recognition.listening || voiceError) && (
                  <motion.p
                    key={recognition.listening ? "listening" : "error"}
                    role="status"
                    initial={{ opacity: 0, height: 0, y: 6 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    exit={{ opacity: 0, height: 0, y: 6 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className={`mb-2 flex items-center gap-2 overflow-hidden text-xs ${
                      recognition.listening ? "text-primary" : "text-red-500"
                    }`}
                  >
                    {recognition.listening ? (
                      <>
                        <VoiceBars className="h-3" />
                        Listening… tap the mic when you&apos;re done
                      </>
                    ) : (
                      voiceError
                    )}
                  </motion.p>
                )}
              </AnimatePresence>

              <div className="flex items-center gap-2 rounded-full glass border py-1.5 pl-4 pr-1.5 transition-colors focus-within:border-primary/60">
                <input
                  ref={inputRef}
                  type="text"
                  dir="auto"
                  value={recognition.listening ? recognition.transcript : input}
                  readOnly={recognition.listening}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  maxLength={500}
                  placeholder={
                    recognition.listening
                      ? "Listening…"
                      : isRateLimited
                        ? "Limit reached…"
                        : "Ask me about Aashir’s work…"
                  }
                  disabled={isLoading || isRateLimited}
                  className="min-w-0 flex-1 bg-transparent py-2 text-base text-foreground placeholder:text-muted/60 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                />

                {/* Voice input language (only where the browser supports the mic) */}
                {recognition.supported && !recognition.listening && (
                  <button
                    type="button"
                    onClick={() =>
                      setVoiceLang((lang) =>
                        lang === "en-US" ? "ur-PK" : "en-US",
                      )
                    }
                    aria-label={
                      "Voice language: " +
                      (voiceLang === "en-US" ? "English" : "Urdu") +
                      ". Tap to switch."
                    }
                    title="Voice input language"
                    className="h-7 flex-shrink-0 cursor-pointer rounded-full border border-primary/25 px-2.5 text-[11px] font-semibold text-muted transition-colors hover:border-primary/60 hover:text-foreground"
                  >
                    {voiceLang === "en-US" ? "EN" : "\u0627\u0631\u062f\u0648"}
                  </button>
                )}

                {/* Microphone */}
                {recognition.supported && (
                  <button
                    type="button"
                    onClick={toggleMic}
                    disabled={
                      (isLoading || isRateLimited) && !recognition.listening
                    }
                    aria-pressed={recognition.listening}
                    aria-label={
                      recognition.listening
                        ? "Stop listening and send"
                        : "Speak your question"
                    }
                    title={
                      recognition.listening
                        ? "Tap to send"
                        : "Speak your question"
                    }
                    className={`relative flex h-10 w-10 flex-shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-40 ${
                      recognition.listening
                        ? "bg-primary text-background"
                        : "text-muted hover:bg-surface hover:text-foreground"
                    }`}
                  >
                    <AnimatePresence>
                      {recognition.listening && (
                        <motion.span
                          key="pulse"
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-full bg-primary/30"
                          initial={{ opacity: 0 }}
                          animate={{
                            scale: [1, 1.4, 1],
                            opacity: [0.7, 0, 0.7],
                          }}
                          exit={{ opacity: 0, transition: { duration: 0.2 } }}
                          transition={{
                            duration: 1.6,
                            ease: "easeInOut",
                            repeat: Infinity,
                          }}
                        />
                      )}
                    </AnimatePresence>
                    <AnimatePresence mode="wait" initial={false}>
                      {recognition.listening ? (
                        <motion.span
                          key="bars"
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.6 }}
                          transition={{ duration: 0.16 }}
                          className="relative flex"
                        >
                          <VoiceBars className="h-4" />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="mic"
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.6 }}
                          transition={{ duration: 0.16 }}
                          className="relative flex"
                        >
                          <Mic className="h-[18px] w-[18px]" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                )}

                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim() || isLoading || isRateLimited}
                  className="flex h-10 w-10 flex-shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-background transition-all hover:bg-primary-hover active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Send message"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </button>
              </div>

              <div className="mt-3 flex justify-center text-center">
                <ShinyText
                  size="sm"
                  weight="normal"
                  speed={3}
                  intensity={1}
                  shineWidth={80}
                  pauseOnHover={true}
                  repeat="infinite"
                  gradientType="linear"
                  className="text-gray-light text-xs"
                >
                  Developed By Aashir Siddiqui
                </ShinyText>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
