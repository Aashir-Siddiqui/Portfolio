"use client";

import Image from "next/image";
import { motion, MotionConfig, type Variants } from "framer-motion";
import ShinyText from "../lightswind/shiny-text";
import { SECTION_CONTAINER } from "@/lib/layout";

const EASE = [0.22, 1, 0.36, 1] as const;

// Two short lines; the last part of each is highlighted
const headline = [
  { plain: ["From Code"], accent: "to" },
  { plain: ["Cloud to"], accent: "Intelligence." },
];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.11, delayChildren: 0.2 } },
};

// Each word rises out of its own mask
const word: Variants = {
  hidden: { y: "115%", rotate: 4 },
  show: { y: "0%", rotate: 0, transition: { duration: 0.9, ease: EASE } },
};

function Word({ children, accent }: { children: string; accent?: boolean }) {
  return (
    <span className="-mb-[0.15em] inline-block overflow-hidden pb-[0.15em] align-bottom">
      <motion.span
        variants={word}
        className={`inline-block origin-bottom-left ${
          accent ? "font-semibold text-primary" : ""
        }`}
      >
        {children}
      </motion.span>
    </span>
  );
}

export default function HeroSection() {
  return (
    <MotionConfig reducedMotion="user">
      <div
        id="home"
        className="font-roobert relative min-h-screen overflow-hidden bg-background transition-colors duration-300"
      >
        {/* Background Image - Completely hidden in Light Mode, Visible in Dark Mode */}
        <div className="hero-bg-container absolute inset-0 w-full h-full overflow-hidden">
          <Image
            src="/hero.png"
            alt="Hero Background"
            fill
            sizes="100vw"
            priority
            className="hero-image object-cover object-top pointer-events-none transition-opacity duration-500"
          />

          {/* Bottom gradient to hide any visible line */}
          <div className="hero-gradient absolute inset-x-0 -bottom-1 h-80 bg-gradient-to-t from-background via-background/80 to-transparent transition-opacity duration-500"></div>

          {/* Overall subtle gradient for better blending */}
          <div className="hero-gradient absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background/60 transition-opacity duration-500"></div>
        </div>

        {/* Light Mode: glassy primary light from the bottom-right corner, reaching
            the intro text. Heavy blur means there are no visible edges, and the
            mask fades it into the About section */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden dark:hidden [mask-image:linear-gradient(to_bottom,black_75%,transparent)]"
        >
          <div className="absolute -bottom-[6%] -right-[10%] h-[70%] w-[55%] rounded-full bg-primary/30 blur-[120px] lg:-bottom-[20%] lg:h-[80%] lg:bg-primary/40 lg:blur-[150px]" />
          <div className="absolute bottom-[10%] right-[18%] h-[42%] w-[48%] rounded-full bg-primary/16 blur-[140px] lg:-bottom-[3%] lg:h-[50%] lg:bg-primary/24 lg:blur-[170px]" />
          <div className="absolute bottom-[17%] right-[38%] h-[30%] w-[34%] rounded-full bg-primary/10 blur-[120px] lg:bottom-[3%] lg:h-[38%] lg:bg-primary/16 lg:blur-[150px]" />
        </div>

        <section className="relative z-10 pt-45 pb-20">
          <div className={`text-center ${SECTION_CONTAINER}`}>
            <motion.h1
              variants={container}
              initial="hidden"
              animate="show"
              className="mb-7 text-5xl font-medium leading-[1.1] tracking-tight text-foreground sm:text-6xl md:text-7xl lg:text-8xl"
            >
              {headline.map((line) => (
                <span key={line.accent} className="block">
                  {line.plain.map((text) => (
                    <span key={text}>
                      <Word>{text}</Word>{" "}
                    </span>
                  ))}
                  <Word accent>{line.accent}</Word>
                </span>
              ))}
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.8, delay: 0.95, ease: EASE }}
              className="mx-auto max-w-2xl"
            >
              <ShinyText
                size="xl"
                weight="normal"
                speed={4}
                intensity={1}
                shineWidth={80}
                pauseOnHover={true}
                repeat="infinite"
                gradientType="linear"
                className="text-gray-light"
              >
                Full Stack Developer, DevOps &amp; Agentic AI Engineer. From first
                sketch to live deployment, I craft fast, secure web platforms,
                automate cloud infrastructure with CI/CD, and build AI agents
                that keep your business moving.
              </ShinyText>
            </motion.div>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
