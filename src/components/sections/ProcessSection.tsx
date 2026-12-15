"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { processData } from "@/lib/data";
import { SECTION_CONTAINER, SECTION_SPACING } from "@/lib/layout";
import SectionHeader from "@/components/SectionHeader";
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  CodeXml,
  Network,
  Bot,
  Database,
  Container,
  Rocket,
  type LucideIcon,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

// Icon for each step
const stepIcons: Record<number, LucideIcon> = {
  1: CodeXml,
  2: Network,
  3: Bot,
  4: Database,
  5: Container,
  6: Rocket,
};

interface ProcessItemProps {
  step: {
    id: number;
    title: string;
    description: string;
    tags: string[];
  };
  total: number;
}

function ProcessItem({ step }: ProcessItemProps) {
  const itemRef = useRef<HTMLLIElement>(null);
  const inView = useInView(itemRef, { once: true, margin: "0px 0px -25% 0px" });
  // On a reload, cards that are already on screen appear one after another,
  // instead of all blurring in at the same moment
  const [cascade, setCascade] = useState<number | null>(null);
  const reached = inView || cascade !== null;
  const reduceMotion = useReducedMotion();
  const Icon = stepIcons[step.id] ?? CodeXml;
  const number = String(step.id).padStart(2, "0");

  useLayoutEffect(() => {
    const top = itemRef.current?.getBoundingClientRect().top ?? Infinity;
    if (top < window.innerHeight * 0.75) setCascade(0.1 + step.id * 0.12);
  }, [step.id]);

  // Every card unfolds downward like a wipe, so the timeline reads as one flow
  const hidden = reduceMotion
    ? { opacity: 0 }
    : { opacity: 0, y: 28, clipPath: "inset(0 0 100% 0 round 16px)" };
  const shown = reduceMotion
    ? { opacity: 1 }
    : { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0 round 16px)" };

  // Soft spotlight that follows the cursor inside the card
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const spotlight = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, color-mix(in srgb, var(--primary) 14%, transparent), transparent 70%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <li ref={itemRef} className="relative pb-8 pl-16 last:pb-0 sm:pl-20">
      {/* Timeline node */}
      <div className="absolute left-0 top-0">
        <div
          className={`relative flex h-12 w-12 items-center justify-center rounded-full border transition-colors duration-700 ${
            reached
              ? "border-primary bg-primary text-background"
              : "border-border bg-surface text-muted"
          }`}
        >
          <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </div>
      </div>

      {/* Card */}
      <motion.div
        initial={hidden}
        animate={reached ? shown : hidden}
        transition={{ duration: 0.9, ease: EASE, delay: cascade ?? 0 }}
        onMouseMove={handleMouseMove}
        className="group relative overflow-hidden rounded-2xl glass border p-5 transition-[border-color,translate] duration-300 hover:-translate-y-0.5 hover:border-primary/40 sm:p-6"
      >
        {/* Cursor spotlight */}
        <motion.span
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* Number watermark */}
        <motion.span
          aria-hidden="true"
          initial={{ opacity: 0, y: 18 }}
          animate={reached ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute right-5 top-3 select-none text-6xl font-bold leading-none text-foreground/[0.05] transition-colors duration-500 group-hover:text-primary/15 sm:text-7xl"
        >
          {number}
        </motion.span>

        {/* Title: slides up out of a mask */}
        <div className="relative mb-2 overflow-hidden pb-1">
          <motion.h3
            initial={{ y: "110%" }}
            animate={reached ? { y: "0%" } : { y: "110%" }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="text-lg font-semibold tracking-tight text-foreground transition-colors duration-300 group-hover:text-primary sm:text-xl"
          >
            {step.title}
          </motion.h3>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={reached ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="relative mb-5 max-w-xl text-sm leading-7 text-muted sm:text-[15px]"
        >
          {step.description}
        </motion.p>

        {/* Tags: spring in one after another */}
        <ul className="relative flex flex-wrap gap-2">
          {step.tags.map((tag, i) => (
            <motion.li
              key={tag}
              initial={{ opacity: 0, y: 10 }}
              animate={
                reached ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }
              }
              transition={{ duration: 0.5, ease: EASE, delay: 0.4 + i * 0.06 }}
              className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-background"
            >
              {tag}
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </li>
  );
}

export default function ProcessSection() {
  const timelineRef = useRef<HTMLOListElement>(null);

  // Progress line fills as the user scrolls through the timeline
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 75%"],
  });
  const lineScale = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    restDelta: 0.001,
  });

  // On a reload the line starts at the right length, instead of sweeping up from zero
  useEffect(() => {
    lineScale.jump(scrollYProgress.get());
  }, [lineScale, scrollYProgress]);

  return (
    <section
      id="process"
      className={`font-roobert relative overflow-hidden bg-background ${SECTION_SPACING}`}
    >
      <div className={`relative ${SECTION_CONTAINER}`}>
        <SectionHeader
          title={processData.heading}
          description={processData.subHeading}
        />

        {/* Timeline */}
        <div className="relative">
          {/* Track */}
          <div
            aria-hidden="true"
            className="absolute bottom-6 left-6 top-6 w-0.5 -translate-x-1/2 rounded-full bg-border"
          />
          {/* Animated progress */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY: lineScale }}
            className="absolute bottom-6 left-6 top-6 w-0.5 origin-top -translate-x-1/2 rounded-full bg-gradient-to-b from-primary via-primary to-primary/40"
          />

          <ol ref={timelineRef} className="relative">
            {processData.steps.map((step) => (
              <ProcessItem
                key={step.id}
                step={step}
                total={processData.steps.length}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
