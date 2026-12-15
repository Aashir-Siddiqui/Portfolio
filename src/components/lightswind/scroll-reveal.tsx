"use client";

import React, { useMemo, useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { cn } from "@/lib/utils";

export interface ScrollRevealProps {
  children: React.ReactNode;
  /** Optional external scroll progress, useful for pinned sections. */
  scrollProgress?: MotionValue<number>;
  containerClassName?: string;
  textClassName?: string;
  enableBlur?: boolean;
  baseOpacity?: number;
  baseRotation?: number;
  blurStrength?: number;
  /** Scroll progress at which the first word starts appearing. */
  threshold?: number;
  springConfig?: {
    damping?: number;
    stiffness?: number;
    mass?: number;
  };
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  align?: "left" | "center" | "right";
  variant?: "default" | "muted" | "accent" | "primary";
}

const sizeClasses = {
  sm: "text-lg md:text-xl",
  md: "text-md sm:text-lg md:text-xl lg:text-2xl",
  lg: "text-2xl md:text-3xl lg:text-4xl xl:text-5xl",
  xl: "text-3xl md:text-4xl lg:text-5xl xl:text-6xl",
  "2xl": "text-4xl md:text-5xl lg:text-6xl xl:text-7xl",
};

const alignClasses = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

const variantClasses = {
  default: "text-foreground",
  muted: "text-muted-foreground",
  accent: "text-accent-foreground",
  primary: "text-primary",
};

type TextPart = {
  value: React.ReactNode;
  isSpace: boolean;
  wordIndex: number;
};

function RevealWord({
  children,
  progress,
  start,
  end,
  baseOpacity,
  enableBlur,
  blurStrength,
}: {
  children: React.ReactNode;
  progress: MotionValue<number>;
  start: number;
  end: number;
  baseOpacity: number;
  enableBlur: boolean;
  blurStrength: number;
}) {
  const opacity = useTransform(progress, [start, end], [baseOpacity, 1]);
  const y = useTransform(progress, [start, end], [12, 0]);
  const filter = useTransform(progress, (p) => {
    // No filter at all once revealed (or for icons): keeps text and icons crisp
    if (!enableBlur || p >= end) return "none";
    const t = Math.min(1, Math.max(0, (p - start) / (end - start)));
    return "blur(" + ((1 - t) * blurStrength).toFixed(2) + "px)";
  });

  return (
    <motion.span className="inline-block" style={{ opacity, y, filter }}>
      {children}
    </motion.span>
  );
}

export function ScrollReveal({
  children,
  scrollProgress,
  containerClassName,
  textClassName,
  enableBlur = true,
  baseOpacity = 0.12,
  baseRotation = 0,
  blurStrength = 3,
  threshold = 0,
  springConfig = {
    damping: 30,
    stiffness: 90,
    mass: 0.8,
  },
  size = "lg",
  align = "left",
  variant = "default",
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const smoothProgress = useSpring(
    scrollProgress ?? scrollYProgress,
    springConfig
  );
  const rotation = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    [baseRotation, 0, 0]
  );

  const splitText = useMemo(() => {
    let wordIndex = 0;

    return React.Children.toArray(children).flatMap((child): TextPart[] => {
      if (typeof child !== "string" && typeof child !== "number") {
        return [
          {
            value: child,
            isSpace: false,
            wordIndex: wordIndex++,
          },
        ];
      }

      return String(child)
        .split(/(\s+)/)
        .filter((part) => part.length > 0)
        .map((part): TextPart => {
          const isSpace = /^\s+$/.test(part);
          const currentWordIndex = isSpace ? -1 : wordIndex++;

          return {
            value: part,
            isSpace,
            wordIndex: currentWordIndex,
          };
        });
    });
  }, [children]);

  const wordCount = splitText.filter((part) => !part.isSpace).length;
  const revealStart = Math.min(Math.max(threshold, 0), 0.95);
  const wordStep = (1 - revealStart) / Math.max(wordCount, 1);
  const revealWindow = Math.min(wordStep * 2.4, 1 - revealStart);

  return (
    <motion.div
      ref={containerRef}
      style={{ rotate: rotation }}
      className={cn("my-5 transform-gpu", containerClassName)}
    >
      <p
        className={cn(
          "leading-relaxed font-semibold",
          sizeClasses[size],
          alignClasses[align],
          variantClasses[variant],
          textClassName
        )}
      >
        {splitText.map((part, index) => {
          if (part.isSpace) {
            return <span key={"space-" + index}>{part.value}</span>;
          }

          const start = revealStart + part.wordIndex * wordStep;
          const end = Math.min(start + revealWindow, 1);

          return (
            <RevealWord
              key={"word-" + index}
              progress={smoothProgress}
              start={start}
              end={Math.max(end, start + 0.001)}
              baseOpacity={baseOpacity}
              enableBlur={enableBlur && typeof part.value === "string"}
              blurStrength={blurStrength}
            >
              {part.value}
            </RevealWord>
          );
        })}
      </p>
    </motion.div>
  );
}

export default ScrollReveal;
