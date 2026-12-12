"use client";

import React, { useEffect, useRef, useState } from "react";
import { faqsData } from "@/lib/data";
import { SECTION_CONTAINER } from "@/lib/layout";
import ShinyText from "@/components/lightswind/shiny-text";
import {
  ArrowUpRight,
  ChevronDown,
  CloudUpload,
  CodeXml,
  FolderKanban,
  Handshake,
  Plug,
  ServerCog,
  ShieldCheck,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

// One icon per question, matched to what the question is about
const iconMap: Record<number, LucideIcon> = {
  1: FolderKanban, // What type of projects
  2: Workflow, // End-to-end development
  3: CodeXml, // Technologies
  4: ServerCog, // Scalable, production-ready systems
  5: Plug, // APIs and integrations
  6: ShieldCheck, // Code quality
  7: CloudUpload, // Deploy and maintain
  8: Handshake, // Long-term / remote work
};

export default function FaqSection() {
  const [openId, setOpenId] = useState<number | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [distance, setDistance] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const distanceMV = useMotionValue(0);

  // Scroll progress across the (extra tall) section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 34,
    mass: 0.4,
    restDelta: 0.0005,
  });
  // Short hold at the start and end so the pin feels intentional:
  // the list rests for the first/last 6% of the scroll, then glides.
  const y = useTransform(
    [smoothProgress, distanceMV],
    ([progress, dist]: number[]) => {
      const t = Math.min(1, Math.max(0, (progress - 0.06) / 0.88));
      return Math.round(-t * dist);
    },
  );

  const toggleFaq = (id: number) => {
    setOpenId(openId === id ? null : id);
  };

  // Pinned layout only on large screens
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // How far the right list has to travel to reveal all of its content
  useEffect(() => {
    if (!isDesktop) {
      setDistance(0);
      distanceMV.set(0);
      return;
    }

    const list = listRef.current;
    const viewport = viewportRef.current;
    if (!list || !viewport) return;

    const measure = () => {
      const d = Math.max(0, list.offsetHeight - viewport.clientHeight);
      setDistance(d);
      distanceMV.set(d);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    observer.observe(viewport);

    return () => observer.disconnect();
  }, [isDesktop, distanceMV]);

  return (
    <section
      id="faq"
      ref={sectionRef}
      className="font-roobert relative bg-background"
      style={
        isDesktop ? { height: "calc(100vh + " + distance + "px)" } : undefined
      }
    >
      {/* Pinned frame (sticky on desktop) */}
      <div className={`relative flex flex-col py-20 sm:py-24 lg:sticky lg:top-0 lg:h-screen lg:justify-center lg:py-0 ${SECTION_CONTAINER}`}>
        <div className="grid items-center gap-10 lg:grid-cols-[380px_1fr] lg:gap-16">
          {/* Left side: heading stays pinned */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center lg:text-start"
          >
            <h2 className="mb-5 text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl md:text-5xl">
              {faqsData.heading}
            </h2>
            <p className="mx-auto max-w-md lg:mx-0">
              <ShinyText
                size="xl"
                weight="normal"
                speed={4}
                intensity={1}
                shineWidth={80}
                pauseOnHover={true}
                repeat="infinite"
                gradientType="linear"
                className="text-muted"
              >
                {faqsData.subHeading}
              </ShinyText>
            </p>
          </motion.div>

          {/* Right side: scrolls while the left stays pinned */}
          <div
            ref={viewportRef}
            className="lg:h-[min(78vh,700px)] lg:overflow-hidden lg:[-webkit-mask-image:linear-gradient(to_bottom,transparent,black_7%,black_93%,transparent)] lg:[mask-image:linear-gradient(to_bottom,transparent,black_7%,black_93%,transparent)]"
          >
            <motion.div
              ref={listRef}
              style={isDesktop ? { y } : undefined}
              className="space-y-3 will-change-transform lg:py-8"
            >
              {faqsData.faqs.map((faq, index) => (
                <motion.div
                  key={faq.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.4,
                    delay: Math.min(index, 4) * 0.05,
                  }}
                >
                  <FaqItem
                    faq={faq}
                    Icon={iconMap[faq.id] ?? FolderKanban}
                    isOpen={openId === faq.id}
                    onToggle={() => toggleFaq(faq.id)}
                  />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Individual FAQ Item Component
interface FaqItemProps {
  faq: {
    id: number;
    question: string;
    answer: string;
  };
  Icon: LucideIcon;
  isOpen: boolean;
  onToggle: () => void;
}

function FaqItem({ faq, Icon, isOpen, onToggle }: FaqItemProps) {
  return (
    <div
      className={`group relative bg-surface/30 dark:bg-surface/30 backdrop-blur-sm border rounded-2xl transition-all duration-300 ${
        isOpen
          ? "border-border/50 dark:border-border/50"
          : "border-border/20 dark:border-border/20 hover:border-border/40 dark:hover:border-border/40"
      }`}
    >
      {/* Question Button */}
      <button
        onClick={onToggle}
        className="w-full text-left px-5 py-4 flex items-center gap-4 transition-all cursor-pointer duration-200"
      >
        {/* Icon */}
        <Icon
          className="h-5 w-5 text-foreground"
          strokeWidth={1.75}
          aria-hidden="true"
        />

        {/* Question Text */}
        <div className="flex-1 pr-2">
          <h3 className="text-base font-medium text-foreground dark:text-foreground leading-snug">
            {faq.question}
          </h3>
        </div>

        {/* Chevron Icon */}
        <div
          className={`flex-shrink-0 transition-transform duration-300 text-foreground/50 dark:text-foreground/50 ${
            isOpen ? "rotate-180" : ""
          }`}
        >
          <ChevronDown className="w-5 h-5" />
        </div>
      </button>

      {/* Answer - Animated */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: {
                duration: 0.3,
                ease: [0.4, 0, 0.2, 1],
              },
              opacity: {
                duration: 0.25,
              },
            }}
            className="overflow-hidden"
          >
            <div className="pr-16 pb-4 pl-[4.75rem]">
              <motion.p
                initial={{ y: -5, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.25, delay: 0.1 }}
                className="text-sm text-muted dark:text-muted leading-relaxed"
              >
                {faq.answer}
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shine Effect on Hover */}
      <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
        <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 bg-gradient-to-r from-transparent via-foreground/5 to-transparent"></div>
      </div>
    </div>
  );
}
