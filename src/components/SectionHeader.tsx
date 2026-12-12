"use client";

import { motion } from "framer-motion";
import ShinyText from "./lightswind/shiny-text";

interface SectionHeaderProps {
  title: string;
  description?: string;
  /** Replace the default bottom spacing (e.g. when a section needs it tighter) */
  marginClassName?: string;
}

// One heading style + one entrance animation for every section
export default function SectionHeader({
  title,
  description,
  marginClassName = "mb-12 sm:mb-16",
}: SectionHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`mx-auto max-w-3xl text-center ${marginClassName}`}
    >
      <h2 className="mb-5 text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-6xl">
        {title}
      </h2>
      {description && (
        <p className="mx-auto max-w-2xl">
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
            {description}
          </ShinyText>
        </p>
      )}
    </motion.div>
  );
}
