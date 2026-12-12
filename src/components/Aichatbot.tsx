"use client";

import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  X,
  Send,
  Bot,
  Loader2,
  RotateCcw,
  BotMessageSquare,
  CodeXml,
  FolderOpen,
  Layers,
  Cpu,
  Mail,
  FileText,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";
import ShinyText from "./lightswind/shiny-text";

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
    "Hi! 👋 I'm Aashir's assistant. Ask me about his **skills**, **projects**, **experience**, or **services** or how to get in touch.",
  timestamp: new Date(),
};

const QUICK_QUESTIONS: { text: string; icon: LucideIcon }[] = [
  { text: "What does Aashir specialize in?", icon: CodeXml },
  { text: "Which projects has he built?", icon: FolderOpen },
  { text: "What services does he offer?", icon: Layers },
  { text: "Tell me about his AI experience", icon: Cpu },
  { text: "How can I hire him?", icon: Mail },
  { text: "Where can I download his CV?", icon: FileText },
];

// Rate limit (client side)
const MESSAGE_LIMIT = 30;
const COOLDOWN_MINUTES = 30;
const STORAGE_KEY = "chatbot_rate_limit";

// Lets the model's "•" bullets render as proper markdown lists
const normalizeMarkdown = (text: string) =>
  text.replace(/^[ \t]*•[ \t]*/gm, "- ");

// Welcome message with a hand that waves forever
function WelcomeGreeting() {
  const reduceMotion = useReducedMotion();

  return (
    <p>
      Hi!{" "}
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
      </motion.span>{" "}
      I&apos;m Aashir&apos;s assistant. Ask me about his{" "}
      <strong className="font-semibold text-foreground">skills</strong>,{" "}
      <strong className="font-semibold text-foreground">projects</strong>,{" "}
      <strong className="font-semibold text-foreground">experience</strong>, or{" "}
      <strong className="font-semibold text-foreground">services</strong> or
      how to get in touch.
    </p>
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

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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

  const pushAssistant = (content: string) =>
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}-a`,
        role: "assistant",
        content,
        timestamp: new Date(),
      },
    ]);

  const handleSend = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || isLoading) return;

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
        body: JSON.stringify({ message: text, history }),
      });
      const data = await response.json();
      pushAssistant(
        data.message || "Sorry, I couldn't process that. Please try again.",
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
    setMessages([{ ...WELCOME_MESSAGE, timestamp: new Date() }]);
    setInput("");
  };

  const messagesLeft = MESSAGE_LIMIT - messageCount;
  const showSuggestions = messages.length === 1 && !isLoading;

  return (
    <>
      {/* Floating button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            key="chat-fab"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsOpen(true)}
            className="group fixed bottom-5 right-5 z-50 h-14 w-14 cursor-pointer rounded-full sm:bottom-6 sm:right-6"
            aria-label="Open AI assistant"
          >
            {/* Two soft rings pulsing outward, offset from each other */}
            {[0, 1.2].map((delay) => (
              <motion.span
                key={delay}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-primary motion-reduce:hidden"
                initial={{ scale: 1, opacity: 0 }}
                animate={{ scale: [1, 1.75], opacity: [0.45, 0] }}
                transition={{
                  duration: 2.4,
                  delay,
                  ease: "easeOut",
                  repeat: Infinity,
                  repeatDelay: 0.4,
                }}
              />
            ))}
            <span className="relative flex h-full w-full items-center justify-center rounded-full bg-primary text-background shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:bg-primary-hover group-active:scale-95">
              <BotMessageSquare className="h-6 w-6" />
            </span>
          </motion.button>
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
            className="font-roobert fixed inset-0 z-[60] flex h-dvh w-full flex-col overflow-hidden bg-background sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(680px,calc(100dvh-3rem))] sm:w-[420px] sm:rounded-3xl sm:border sm:border-border/60 sm:shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-shrink-0 items-center justify-between gap-3 border-b border-border/50 bg-surface/60 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative flex-shrink-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-background">
                    <Bot className="h-5 w-5" />
                  </div>
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold leading-tight text-foreground">
                    Aashir&apos;s Assistant
                  </h3>
                  <p className="truncate text-xs text-muted">
                    {isLoading
                      ? "Typing…"
                      : "Ask about skills, projects & more"}
                  </p>
                </div>
              </div>

              <div className="flex flex-shrink-0 items-center gap-1">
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

            <>
              {/* Messages */}
              <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-2.5 ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {message.role === "assistant" && (
                      <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center text-primary">
                        <Bot className="h-6 w-6" />
                      </div>
                    )}

                    <div
                      className={`flex max-w-[85%] flex-col ${
                        message.role === "user" ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`px-3.5 py-2.5 text-sm leading-relaxed ${
                          message.role === "user"
                            ? "rounded-2xl rounded-tr-md bg-primary text-background"
                            : "rounded-2xl rounded-tl-md border border-border/50 bg-surface text-foreground"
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
                                <ul className="my-2 list-disc space-y-1 pl-5 marker:text-primary">
                                  {children}
                                </ul>
                              ),
                              ol: ({ children }) => (
                                <ol className="my-2 list-decimal space-y-1 pl-5 marker:text-primary">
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
                      <span className="mt-1 px-1 text-[10px] text-muted/70">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Typing indicator */}
                {isLoading && (
                  <div className="flex gap-2.5">
                    <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="flex items-center gap-1 rounded-2xl rounded-tl-md border border-border/50 bg-surface px-4 py-3.5">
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
                      {QUICK_QUESTIONS.map(
                        ({ text, icon: QuestionIcon }, i) => (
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
                            className="group flex w-full cursor-pointer items-center gap-3 rounded-full border border-border/60 bg-surface py-1.5 pl-1.5 pr-4 text-left text-sm text-foreground transition-colors duration-200 hover:border-primary/60 hover:bg-surface-light active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-background">
                              <QuestionIcon
                                className="h-4 w-4"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                            </span>
                            <span className="min-w-0 flex-1 truncate">
                              {text}
                            </span>
                            <ArrowUpRight
                              className="h-4 w-4 flex-shrink-0 text-muted transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                              aria-hidden="true"
                            />
                          </motion.button>
                        ),
                      )}
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="flex-shrink-0 border-t border-border/50 bg-background px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-4 sm:pb-3">
                {isRateLimited ? (
                  <div className="mb-3 rounded-xl border border-border/60 bg-surface px-3 py-2.5 text-xs text-muted">
                    Message limit reached ({MESSAGE_LIMIT} messages). Try again
                    in{" "}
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

                <div className="flex items-center gap-2 rounded-full border border-border/60 bg-surface py-1.5 pl-4 pr-1.5 transition-colors focus-within:border-primary/60">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    maxLength={500}
                    placeholder={
                      isRateLimited
                        ? "Limit reached…"
                        : "Ask about Aashir's work…"
                    }
                    disabled={isLoading || isRateLimited}
                    className="min-w-0 flex-1 bg-transparent py-2 text-base text-foreground placeholder:text-muted/60 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                  />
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

                <div className="flex justify-center text-center mt-3">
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
            </>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
