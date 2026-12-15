"use client";

import ScrollReveal from "@/components/lightswind/scroll-reveal";
import SectionHeader from "@/components/SectionHeader";
import { aboutData } from "@/lib/data";
import { SECTION_CONTAINER } from "@/lib/layout";
import Image from "next/image";
import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

const iconPhrases = [
  { phrase: "clear strategy,", src: "/about/bullseye.svg" },
  { phrase: "thoughtful design,", src: "/about/bulb.svg" },
  { phrase: "support the people who use them.", src: "/about/loudspeaker.svg" },
  { phrase: "as they grow.", src: "/about/seedling.svg" },
  { phrase: "lasting impact.", src: "/about/impact.svg" },
];

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

// Scroll-linked, plays once as the text around the icon is revealed:
// the icon first swings a little to the opposite side while growing, then
// settles into a slightly larger, tilted pose.
//   direction -1 → ends with its LEFT side down (tilted left)
//   direction  1 → ends with its RIGHT side down (tilted right)
// Directions alternate icon by icon.
const SWING_DEG = 16;
const FINAL_TILT_DEG = 12;
const PEAK_SCALE = 1.4;
const FINAL_SCALE = 1.15;

function AboutIcon({
  src,
  direction,
  progress,
  start,
  end,
}: {
  src: string;
  direction: 1 | -1;
  progress: MotionValue<number>;
  start: number;
  end: number;
}) {
  const reduceMotion = useReducedMotion();
  const smooth = useSpring(progress, {
    damping: 32,
    stiffness: 140,
    mass: 0.6,
  });

  const peak = start + (end - start) * 0.45;
  const range = [start, peak, end];

  const rotate = useTransform(
    smooth,
    range,
    reduceMotion ? [0, 0, 0] : [0, -direction * SWING_DEG, direction * FINAL_TILT_DEG]
  );
  const scale = useTransform(
    smooth,
    range,
    reduceMotion ? [1, 1, 1] : [1, PEAK_SCALE, FINAL_SCALE]
  );

  return (
    <motion.span
      aria-hidden="true"
      style={{ rotate, scale }}
      className="mx-2 inline-flex h-7 w-7 translate-y-1 items-center justify-center rounded-lg glass backdrop-blur-none border sm:mx-2.5 sm:h-8 sm:w-8"
    >
      {/* Drawn at 2x and shown smaller, so it stays sharp while it scales */}
      <Image
        src={src}
        alt=""
        width={80}
        height={80}
        unoptimized
        className="h-5 w-5"
      />
    </motion.span>
  );
}

function renderAboutCopy(copy: string, progress: MotionValue<number>) {
  const phrasePattern =
    /(clear strategy,|thoughtful design,|support the people who use them\.|as they grow\.|lasting impact\.)/g;

  const parts = copy.split(phrasePattern);

  // ScrollReveal reveals word by word (every icon counts as one word), so the
  // same word index tells us when each icon's text is reached while scrolling.
  const iconCount = parts.filter((part) =>
    iconPhrases.some((item) => item.phrase === part)
  ).length;
  const totalWords =
    parts.reduce((sum, part) => sum + countWords(part), 0) + iconCount;

  let wordIndex = 0;

  return parts.map((part, index) => {
    const iconIndex = iconPhrases.findIndex((item) => item.phrase === part);
    const match = iconPhrases[iconIndex];

    wordIndex += countWords(part);

    if (!match) {
      return part;
    }

    // The icon sits right after the last word of its phrase
    const reachedAt = wordIndex / totalWords;
    wordIndex += 1;

    const end = Math.min(reachedAt + 0.1, 1);
    const start = Math.min(reachedAt, end - 0.05);

    return [
      part,
      <AboutIcon
        key={"about-icon-" + index}
        src={match.src}
        direction={iconIndex % 2 === 0 ? -1 : 1}
        progress={progress}
        start={start}
        end={end}
      />,
    ];
  });
}

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end 105%"],
  });

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-label="About me"
      className="font-roobert relative h-[220svh] bg-background"
    >
      <div className="sticky top-0 flex h-svh flex-col justify-center bg-background pt-20 pb-5">
        <div className={SECTION_CONTAINER}>
          <SectionHeader
            title="Beyond the Code"
            description="Where sharp thinking meets software that makes a difference."
            marginClassName="mb-4 sm:mb-5"
          />
        </div>
        <ScrollReveal
          scrollProgress={scrollYProgress}
          containerClassName={SECTION_CONTAINER}
          textClassName="font-normal leading-[1.7] tracking-normal text-foreground/85"
          enableBlur
          baseOpacity={0.12}
          baseRotation={0}
          blurStrength={2}
          threshold={0}
          springConfig={{ damping: 32, stiffness: 140, mass: 0.6 }}
          size="md"
          align="center"
          variant="default"
        >
          {renderAboutCopy(aboutData.intro.description.join(" "), scrollYProgress)}
        </ScrollReveal>
      </div>
    </section>
  );
}
