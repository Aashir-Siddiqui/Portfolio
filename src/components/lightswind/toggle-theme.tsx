"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { flushSync } from "react-dom";
import { cn } from "../../lib/utils";

type AnimationType =
  | "none"
  | "circle-spread"
  | "round-morph"
  | "swipe-left"
  | "swipe-up"
  | "diag-down-right"
  | "fade-in-out"
  | "shrink-grow"
  | "flip-x-in"
  | "split-vertical"
  | "swipe-right"
  | "swipe-down"
  | "wave-ripple";

interface ToggleThemeProps extends React.ComponentPropsWithoutRef<"button"> {
  duration?: number;
  animationType?: AnimationType;
}

export const ToggleTheme = ({
  className,
  duration = 400,
  animationType = "circle-spread",
  ...props
}: ToggleThemeProps) => {
  const [isDark, setIsDark] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Check current theme
    const checkTheme = () => {
      const hasDarkClass = document.documentElement.classList.contains("dark");
      setIsDark(hasDarkClass);
    };

    checkTheme();

    // Watch for class changes
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const toggleTheme = useCallback(async () => {
    if (!buttonRef.current) return;

    const newTheme = !isDark;
    const root = document.documentElement;

    const applyTheme = () => {
      setIsDark(newTheme);
      root.classList.toggle("dark", newTheme);
      try {
        localStorage.setItem("theme", newTheme ? "dark" : "light");
      } catch {
        /* storage unavailable */
      }
    };

    // Turn CSS transitions off while the theme flips, so every colour changes
    // at once instead of fading from the old value (see .theme-switching).
    root.classList.add("theme-switching");
    const finish = () => root.classList.remove("theme-switching");

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // No animation: switch instantly
    if (
      !document.startViewTransition ||
      prefersReducedMotion ||
      animationType === "none"
    ) {
      flushSync(applyTheme);
      // Re-enable transitions only after the new colours have been painted
      requestAnimationFrame(() => requestAnimationFrame(finish));
      return;
    }

    const transition = document.startViewTransition(() => {
      flushSync(applyTheme);
    });
    transition.finished.then(finish, finish);

    try {
      await transition.ready;
    } catch {
      // Transition was skipped (e.g. rapid clicks): theme is already applied
      finish();
      return;
    }

    // Calculate coordinates and dimensions for spatial animations
    const { top, left, width, height } =
      buttonRef.current.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const maxRadius = Math.hypot(
      Math.max(left, window.innerWidth - left),
      Math.max(top, window.innerHeight - top)
    );
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Implement animations based on type
    switch (animationType) {
      case "circle-spread":
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${maxRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration,
            easing: "ease-in-out",
            pseudoElement: "::view-transition-new(root)",
          }
        );
        break;

      case "round-morph":
        document.documentElement.animate(
          [
            { opacity: 0, transform: "scale(0.8) rotate(5deg)" },
            { opacity: 1, transform: "scale(1) rotate(0deg)" },
          ],
          {
            duration: duration * 1.2,
            easing: "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
        break;

      case "swipe-left":
        document.documentElement.animate(
          {
            clipPath: [`inset(0 0 0 ${viewportWidth}px)`, `inset(0 0 0 0)`],
          },
          {
            duration,
            easing: "cubic-bezier(0.2, 0, 0, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
        break;

      case "swipe-up":
        document.documentElement.animate(
          {
            clipPath: [`inset(${viewportHeight}px 0 0 0)`, `inset(0 0 0 0)`],
          },
          {
            duration,
            easing: "cubic-bezier(0.2, 0, 0, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
        break;

      case "diag-down-right":
        document.documentElement.animate(
          {
            clipPath: [
              `polygon(0 0, 0 0, 0 0, 0 0)`,
              `polygon(0 0, 100% 0, 100% 100%, 0 100%)`,
            ],
          },
          {
            duration: duration * 1.5,
            easing: "cubic-bezier(0.4, 0, 0.2, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
        break;

      case "fade-in-out":
        document.documentElement.animate(
          {
            opacity: [0, 1],
          },
          {
            duration: duration * 0.5,
            easing: "ease-in-out",
            pseudoElement: "::view-transition-new(root)",
          }
        );
        break;

      case "shrink-grow":
        document.documentElement.animate(
          [
            { transform: "scale(0.9)", opacity: 0 },
            { transform: "scale(1)", opacity: 1 },
          ],
          {
            duration: duration * 1.2,
            easing: "cubic-bezier(0.19, 1, 0.22, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
        document.documentElement.animate(
          [
            { transform: "scale(1)", opacity: 1 },
            { transform: "scale(1.05)", opacity: 0 },
          ],
          {
            duration: duration * 1.2,
            easing: "cubic-bezier(0.19, 1, 0.22, 1)",
            pseudoElement: "::view-transition-old(root)",
          }
        );
        break;

      case "flip-x-in":
        const styleElement = document.createElement("style");
        styleElement.textContent = `
          ::view-transition-group(root) { perspective: 1000px; }
          ::view-transition-old(root) { transform-origin: center; animation: flip-out 400ms forwards; }
          ::view-transition-new(root) { transform-origin: center; animation: flip-in 400ms forwards; }
          
          @keyframes flip-out { from { transform: rotateY(0deg); opacity: 1; } to { transform: rotateY(-90deg); opacity: 0; } }
          @keyframes flip-in { from { transform: rotateY(90deg); opacity: 0; } to { transform: rotateY(0deg); opacity: 1; } }
        `;
        document.head.appendChild(styleElement);
        transition.finished.then(
          () => styleElement.remove(),
          () => styleElement.remove()
        );
        break;

      case "split-vertical":
        document.documentElement.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: duration * 0.75,
          easing: "ease-in",
          pseudoElement: "::view-transition-new(root)",
        });
        document.documentElement.animate(
          [
            { clipPath: "inset(0 0 0 0)", transform: "none" },
            { clipPath: "inset(0 40% 0 40%)", transform: "scale(1.2)" },
            { clipPath: "inset(0 50% 0 50%)", transform: "scale(1)" },
          ],
          {
            duration: duration * 1.5,
            easing: "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
            pseudoElement: "::view-transition-old(root)",
          }
        );
        break;

      case "swipe-right":
        document.documentElement.animate(
          {
            clipPath: [`inset(0 ${viewportWidth}px 0 0)`, `inset(0 0 0 0)`],
          },
          {
            duration,
            easing: "cubic-bezier(0.2, 0, 0, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
        break;

      case "swipe-down":
        document.documentElement.animate(
          {
            clipPath: [`inset(0 0 ${viewportHeight}px 0)`, `inset(0 0 0 0)`],
          },
          {
            duration,
            easing: "cubic-bezier(0.2, 0, 0, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
        break;

      case "wave-ripple":
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0% at 50% 50%)`,
              `circle(${maxRadius}px at 50% 50%)`,
            ],
          },
          {
            duration: duration * 1.5,
            easing: "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
        break;

      default:
        // "none" is already handled by the early return above
        break;
    }
  }, [isDark, duration, animationType]);

  return (
    <>
      <button
        ref={buttonRef}
        onClick={toggleTheme}
        className={cn("transition-colors duration-300", className)}
        aria-label="Toggle theme"
        {...props}
      >
        {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </button>

      {animationType !== "flip-x-in" && (
        <style
          dangerouslySetInnerHTML={{
            __html: `
              ::view-transition-old(root),
              ::view-transition-new(root) {
                animation: none;
                mix-blend-mode: normal;
              }
            `,
          }}
        />
      )}
    </>
  );
};
