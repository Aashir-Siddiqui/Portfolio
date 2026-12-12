"use client";

import { Home, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, MotionConfig } from "framer-motion";
import AnimatedButton from "@/components/AnimatedButton";

const EASE = [0.22, 1, 0.36, 1] as const;

// Each block rises in, one after another
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.8, delay, ease: EASE },
});

export default function NotFound() {
  const router = useRouter();

  // If there is no previous page (direct visit), go home instead
  const handleGoBack = () => {
    if (window.history.length > 1) router.back();
    else router.push("/");
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="font-roobert relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-16">
        {/* Soft glow behind the content */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full bg-primary/15 blur-3xl"
        />

        <div className="relative w-full max-w-2xl text-center">
          <motion.p
            {...rise(0)}
            className="text-[7rem] font-bold leading-none tracking-tight text-primary sm:text-[11rem]"
          >
            404
          </motion.p>

          <motion.h1
            {...rise(0.15)}
            className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl"
          >
            Page not found
          </motion.h1>

          <motion.p
            {...rise(0.3)}
            className="mx-auto mt-4 max-w-md text-base leading-7 text-muted sm:text-lg"
          >
            The page you are looking for does not exist or has been moved.
          </motion.p>

          <motion.div
            {...rise(0.45)}
            className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <AnimatedButton
              label="Back to Home"
              icon={Home}
              iconSize={18}
              size="lg"
              onClick={() => router.push("/")}
            />
            <button
              type="button"
              onClick={handleGoBack}
              className="group flex cursor-pointer items-center gap-2 rounded-full border border-border px-8 py-3 text-lg font-semibold text-foreground transition-colors duration-300 hover:border-primary hover:bg-surface"
            >
              <ArrowLeft
                size={18}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />
              Go Back
            </button>
          </motion.div>
        </div>
      </main>
    </MotionConfig>
  );
}
