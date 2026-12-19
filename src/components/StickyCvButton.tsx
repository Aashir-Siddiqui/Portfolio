"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, Check } from "lucide-react";
import { Download } from "@/components/lightswind/Download";
import posthog from "posthog-js";

const CV_PATH = "/cv/Aashir-Siddiqui-CV.pdf";
const CV_FILE_NAME = "Aashir-Siddiqui-CV.pdf";

const SHOW_EVERY_MS = 20_000;
const SHOW_FOR_MS = 5_000;
const EASE = [0.22, 1, 0.36, 1] as const;

// Short intro shown under the name (edit this text to change it)
const INTRO =
  "I build production ready Web apps, cloud native infrastructure, and multi agent AI systems.";

export default function StickyCvButton() {
  const [autoOpen, setAutoOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [cycle, setCycle] = useState(0);
  const [downloaded, setDownloaded] = useState(false);
  const reduceMotion = useReducedMotion();
  const hideTimer = useRef<number | null>(null);
  const doneTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (doneTimer.current) window.clearTimeout(doneTimer.current);
    };
  }, []);

  // Periodic reminder (skipped while the tab is in the background)
  useEffect(() => {
    const show = () => {
      if (document.hidden) return;
      setCycle((c) => c + 1);
      setAutoOpen(true);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
      hideTimer.current = window.setTimeout(
        () => setAutoOpen(false),
        SHOW_FOR_MS
      );
    };

    const interval = window.setInterval(show, SHOW_EVERY_MS);
    return () => {
      window.clearInterval(interval);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, []);

  const handleDownloadCV = () => {
    const link = document.createElement("a");
    link.href = CV_PATH;
    link.download = CV_FILE_NAME;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setAutoOpen(false);
    posthog.capture("cv_downloaded");

    // Success feedback: the icon turns into a tick and a ring draws around it
    setDownloaded(true);
    if (doneTimer.current) window.clearTimeout(doneTimer.current);
    doneTimer.current = window.setTimeout(() => setDownloaded(false), 2000);
  };

  const open = autoOpen || hovered;

  // Inner items rise in one after another (instant for reduced motion)
  const item = (delay: number) => ({
    initial: { opacity: 0, y: reduceMotion ? 0 : 8 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduceMotion ? 0 : 0.4,
      delay: reduceMotion ? 0 : delay,
      ease: EASE,
    },
  });

  return (
    <button
      type="button"
      onClick={handleDownloadCV}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="font-roobert fixed bottom-6 left-6 z-50 h-14 w-14 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      aria-label="Download my CV"
    >
      {/* Resume preview card (above the button) */}
      <AnimatePresence>
        {open && (
          <motion.span
            key="card"
            aria-hidden="true"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: 10,
              scale: 0.96,
              transition: { duration: 0.2, ease: "easeIn" },
            }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 260, damping: 22 }
            }
            style={{ transformOrigin: "bottom left" }}
            className="glass absolute bottom-[calc(100%+12px)] left-0 block w-[252px] overflow-hidden rounded-2xl p-4 text-left shadow-none"
          >
            {/* One light sweep across the glass */}
            {!reduceMotion && (
              <motion.span
                key={"sweep-" + cycle}
                aria-hidden="true"
                initial={{ x: "-120%" }}
                animate={{ x: "420%" }}
                transition={{ duration: 1.2, delay: 0.3, ease: "easeInOut" }}
                className="pointer-events-none absolute inset-y-0 left-0 block w-1/4 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
              />
            )}

            {/* Header: avatar + name + PDF tag */}
            <motion.span {...item(0.05)} className="relative flex items-center gap-3">
              <span className="relative block h-10 w-10 shrink-0 overflow-hidden rounded-full border border-primary/60 bg-primary/10">
                <Image
                  src="/logo.svg"
                  alt=""
                  width={80}
                  height={80}
                  sizes="40px"
                  className="h-full w-full origin-[50%_38%] mt-0.5 object-cover"
                />
              </span>
              <span className="block min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold leading-tight text-foreground">
                  Aashir Siddiqui
                </span>
                <span className="mt-0.5 block truncate text-xs leading-tight text-muted">
                  Full Stack · Agentic AI
                </span>
              </span>
            </motion.span>

            {/* Short intro: wipes in from the left */}
            <motion.span
              initial={{
                opacity: 0,
                clipPath: reduceMotion ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)",
              }}
              animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }}
              transition={{
                duration: reduceMotion ? 0 : 0.7,
                delay: reduceMotion ? 0 : 0.2,
                ease: EASE,
              }}
              className="relative mt-3.5 block text-[13px] leading-relaxed text-foreground/80"
            >
              {INTRO}
            </motion.span>

            {/* CTA */}
            <motion.span
              {...item(0.45)}
              className="relative mt-4 flex items-center justify-between gap-3 rounded-full bg-primary px-3.5 py-2.5 text-background"
            >
              <span className="text-sm font-semibold tracking-tight">
                Download my CV
              </span>
              <motion.span
                animate={reduceMotion ? undefined : { y: [0, 3, 0] }}
                transition={{ duration: 1.2, ease: "easeInOut", repeat: Infinity }}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-background/20"
              >
                <ArrowDown className="h-3.5 w-3.5" strokeWidth={2.5} />
              </motion.span>
            </motion.span>

            {/* Hairline timer: drains while the reminder is showing */}
            {autoOpen && !hovered && (
              <motion.span
                key={"timer-" + cycle}
                aria-hidden="true"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: SHOW_FOR_MS / 1000, ease: "linear" }}
                className="absolute bottom-0 left-0 block h-[2px] w-full origin-left bg-primary/60"
              />
            )}
          </motion.span>
        )}
      </AnimatePresence>

      {/* The button itself */}
      <motion.span
        // Small nudge each time the reminder card opens, to catch the eye
        animate={
          autoOpen && !hovered && !reduceMotion ? { y: [0, -7, 0] } : { y: 0 }
        }
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.9 }}
        transition={{
          y: { duration: 0.55, delay: 0.1, ease: EASE },
          scale: { type: "spring", stiffness: 400, damping: 22 },
        }}
        className="relative z-10 flex h-14 w-14 items-center justify-center overflow-visible rounded-full bg-primary text-background transition-colors duration-300 hover:bg-primary-hover"
      >
        {/* Soft top highlight for a polished, glassy finish */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-white/20 via-transparent to-transparent"
        />

        {/* Ring that draws around the button after a download */}
        <svg
          aria-hidden="true"
          viewBox="0 0 68 68"
          className="pointer-events-none absolute -inset-[6px] h-[calc(100%+12px)] w-[calc(100%+12px)] -rotate-90"
        >
          <motion.circle
            cx="34"
            cy="34"
            r="32"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="text-primary"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={
              downloaded
                ? { pathLength: 1, opacity: 1 }
                : { pathLength: 0, opacity: 0 }
            }
            transition={{
              pathLength: { duration: reduceMotion ? 0 : 0.7, ease: EASE },
              opacity: { duration: 0.2 },
            }}
          />
        </svg>

        {/* Icon: animated download arrow, swaps to a tick after downloading */}
        <AnimatePresence mode="wait" initial={false}>
          {downloaded ? (
            <motion.span
              key="done"
              initial={{ scale: 0, rotate: reduceMotion ? 0 : -90, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0, opacity: 0, transition: { duration: 0.15 } }}
              transition={{ type: "spring", stiffness: 420, damping: 20 }}
              className="relative flex"
            >
              <Check className="h-6 w-6" strokeWidth={2.5} />
            </motion.span>
          ) : (
            <motion.span
              key="download"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0, transition: { duration: 0.15 } }}
              transition={{ duration: 0.25, ease: EASE }}
              className="relative flex"
            >
              <Download width={24} height={24} stroke="currentColor" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>
    </button>
  );
}
