"use client";

import { allSkills } from "@/lib/data";
import { SECTION_CONTAINER, SECTION_SPACING } from "@/lib/layout";
import SectionHeader from "@/components/SectionHeader";
import { motion, MotionConfig, useInView } from "framer-motion";
import Image from "next/image";
import { useRef, useState } from "react";

export default function SkillsSection() {
  // Divide skills into 3 different groups
  const rowSize = Math.ceil(allSkills.length / 3);
  const firstRowSkills = allSkills.slice(0, rowSize);
  const secondRowSkills = allSkills.slice(rowSize, rowSize * 2);
  const thirdRowSkills = allSkills.slice(rowSize * 2);

  return (
    <MotionConfig reducedMotion="user">
    <section
      id="skills"
      className={`font-roobert bg-background overflow-hidden ${SECTION_SPACING}`}
    >
      <div className={SECTION_CONTAINER}>
        <SectionHeader
          title="A Stack Built to Scale"
          description="The tools I use to ship fast, reliable products."
        />

        {/* Each row's skills slide in from alternating sides while the edge
            fades stay fixed, so no hard edge is ever visible */}
        {[firstRowSkills, secondRowSkills, thirdRowSkills].map((row, i) => (
          <MarqueeRow
            key={i}
            index={i}
            skills={row}
            direction={i % 2 ? "left" : "right"}
          />
        ))}
      </div>
    </section>
    </MotionConfig>
  );
}

// Marquee Row Component
function MarqueeRow({
  skills,
  direction,
  index,
}: {
  skills: typeof allSkills;
  direction: "left" | "right";
  index: number;
}) {
  const [isPaused, setIsPaused] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);
  // The static row is what gets watched, so it can never be hidden by its own slide
  const inView = useInView(rowRef, { once: true, amount: 0.3 });

  return (
    <div
      ref={rowRef}
      className="relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Enhanced Gradient Fades */}
      <div className="absolute left-0 top-0 bottom-0 w-24 md:w-32 bg-gradient-to-r from-background dark:from-background via-background/80 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 md:w-32 bg-gradient-to-l from-background dark:from-background via-background/80 to-transparent z-10 pointer-events-none" />

      {/* Marquee Content: each row opens like a curtain from the centre */}
      <motion.div
        className="flex overflow-hidden"
        initial={{ opacity: 0, y: 24, clipPath: "inset(0 50% 0 50% round 24px)" }}
        animate={
          inView
            ? { opacity: 1, y: 0, clipPath: "inset(0 0% 0 0% round 24px)" }
            : { opacity: 0, y: 24, clipPath: "inset(0 50% 0 50% round 24px)" }
        }
        transition={{
          duration: 1.3,
          delay: index * 0.18,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        <div className="shrink-0">
        <div
          className={`flex gap-4 md:gap-6 py-8 ${
            direction === "right"
              ? isPaused
                ? "[animation-play-state:paused] animate-scroll-right"
                : "animate-scroll-right"
              : isPaused
              ? "[animation-play-state:paused] animate-scroll-left"
              : "animate-scroll-left"
          }`}
        >
          {/* Triple skills for seamless loop */}
          {[...skills, ...skills, ...skills].map((skill, index) => (
            <SkillCard key={`${skill.id}-${index}`} skill={skill} />
          ))}
        </div>
        </div>
      </motion.div>

      {/* CSS Animations */}
      <style jsx>{`
        .animate-scroll-right {
          animation: scroll-right 60s linear infinite;
        }

        .animate-scroll-left {
          animation: scroll-left 60s linear infinite;
        }

        @keyframes scroll-right {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-33.333%);
          }
        }

        @keyframes scroll-left {
          0% {
            transform: translateX(-33.333%);
          }
          100% {
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
}

// Enhanced Skill Card Component with Glassy Effect
function SkillCard({
  skill,
}: {
  skill: { id: string; name: string; logo?: string };
}) {
  const [showName, setShowName] = useState(false);

  return (
    <motion.div
      className="group flex-shrink-0 relative"
      whileHover={{ y: -8 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setShowName(true)}
      onMouseLeave={() => setShowName(false)}
    >
      {/* Glassy Card Container */}
      <div className="group relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 glass backdrop-blur-none border rounded-3xl hover:border-primary/60 transition-[border-color] duration-300">
        {/* Shine Effect */}
        <div className="absolute inset-0 rounded-3xl overflow-hidden">
          <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 bg-gradient-to-r from-transparent via-foreground/10 to-transparent"></div>
        </div>

        {/* Logo */}
        <div className="relative w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 z-10 flex items-center justify-center">
          {skill.logo ? (
            <Image
              src={skill.logo}
              alt={skill.name}
              width={64}
              height={64}
              className="object-contain transition-transform duration-500 ease-out group-hover:scale-110"
            />
          ) : (
            <span
              aria-label={skill.name}
              className="text-sm sm:text-base font-bold text-primary"
            >
              {skill.name
                .split(/[\s(]+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0])
                .join("")}
            </span>
          )}
        </div>

        {/* Reflection Effect */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-background/10 to-transparent rounded-b-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>

      {/* Enhanced Name Label - Shows on hover */}
      <div
        className={`absolute -bottom-6 sm:-bottom-8 left-1/2 -translate-x-1/2 transition-all duration-300 z-20 ${
          showName
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        <div className="relative">
          {/* Glow behind label */}
          {/* <div className="absolute inset-0 bg-primary/20 rounded-xl blur-md"></div> */}

          {/* Label */}
          <span className="relative block text-xs sm:text-sm font-semibold text-foreground dark:text-foreground whitespace-nowrap">
            {skill.name}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
