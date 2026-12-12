"use client";

import type { MouseEvent } from "react";
import { servicesData } from "@/lib/data";
import { SECTION_CONTAINER, SECTION_SPACING } from "@/lib/layout";
import SectionHeader from "@/components/SectionHeader";
import {
  Bot,
  Layers,
  CloudCog,
  CodeXml,
  Check,
  type LucideIcon,
} from "lucide-react";
import { motion, MotionConfig, type Variants } from "framer-motion";

const iconMap: Record<string, LucideIcon> = {
  "full-stack": CodeXml,
  "ai-automation": Bot,
  "saas-paas": Layers,
  "devops-cloud": CloudCog,
};

const EASE = [0.22, 1, 0.36, 1] as const;

// The card rises first, then its icon, text and points follow one by one
const card: Variants = {
  hidden: { opacity: 0, y: 40 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: EASE, staggerChildren: 0.08, delayChildren: 0.2 },
  },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

// Icon badge: a ring draws itself around the badge, then the icon settles into focus
const ring: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: { pathLength: 1, opacity: 1, transition: { duration: 1.1, ease: EASE } },
};

const focusIn: Variants = {
  hidden: { opacity: 0, scale: 0.7, filter: "blur(6px)" },
  show: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.8, delay: 0.35, ease: EASE },
  },
};

const line: Variants = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 0.9, ease: EASE } },
};

export default function ServicesSection() {
  return (
    <MotionConfig reducedMotion="user">
      <section
        id="services"
        className={`font-roobert bg-background ${SECTION_SPACING}`}
      >
        <div className={SECTION_CONTAINER}>
          <SectionHeader
            title={servicesData.heading}
            description={servicesData.subHeading}
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
            {servicesData.services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

// Spotlight position is stored in CSS variables, so moving the mouse never re-renders
function trackMouse(e: MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
}

function ServiceCard({
  service,
}: {
  service: (typeof servicesData.services)[number];
}) {
  const Icon = iconMap[service.id] ?? CodeXml;

  return (
    <motion.article
      variants={card}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.25 }}
      onMouseMove={trackMouse}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border/50 bg-surface/40 p-6 transition-[border-color,background-color,translate] duration-300 hover:-translate-y-1 hover:border-primary/50 hover:bg-surface/70 sm:p-7 lg:p-8"
    >
      <motion.span
        aria-hidden="true"
        variants={line}
        className="absolute inset-x-0 top-0 h-0.5 origin-left bg-primary/70"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(320px_circle_at_var(--x)_var(--y),color-mix(in_srgb,var(--primary)_12%,transparent),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      <div className="relative mb-6 h-14 w-14">
        <svg
          aria-hidden="true"
          viewBox="0 0 56 56"
          className="absolute inset-0 -rotate-90 text-primary transition-transform duration-700 ease-out group-hover:rotate-[270deg]"
        >
          <motion.circle
            variants={ring}
            cx="28"
            cy="28"
            r="27"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute inset-1.5 flex items-center justify-center rounded-full bg-primary/10 text-primary transition-colors duration-500 group-hover:bg-primary group-hover:text-background">
          <motion.span variants={focusIn} className="flex">
            <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </motion.span>
        </span>
      </div>

      <motion.h3
        variants={rise}
        className="relative mb-3 text-xl font-semibold leading-snug tracking-tight text-foreground sm:text-2xl"
      >
        {service.title}
      </motion.h3>

      <motion.p
        variants={rise}
        className="relative mb-6 text-sm leading-relaxed text-muted sm:text-[15px]"
      >
        {service.description}
      </motion.p>

      {/* Points (pinned to the bottom so every card lines up) */}
      <ul className="relative mt-auto space-y-3">
        {service.points.map((point) => (
          <motion.li
            key={point}
            variants={rise}
            className="flex items-start gap-3 text-sm text-foreground/85"
          >
            <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary text-background">
              <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
            </span>
            <span className="leading-snug">{point}</span>
          </motion.li>
        ))}
      </ul>
    </motion.article>
  );
}
