"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { ArrowUp } from "lucide-react";
import { useSyncExternalStore } from "react";
import { isPastHero, isPastHeroServer, subscribeScroll } from "@/lib/scroll";

/**
 * Round "back to top" button, bottom right, once the hero has scrolled away.
 * A ring around it fills as you read down the page.
 */
export function BackToTop() {
  const shown = useSyncExternalStore(subscribeScroll, isPastHero, isPastHeroServer);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });

  return (
    <button
      type="button"
      onClick={() => scrollTo({ top: 0 })}
      aria-label="Back to top"
      data-shown={shown}
      inert={!shown}
      className="back-to-top group fixed bottom-5 right-5 z-[80] grid size-14 place-items-center rounded-full bg-ink text-bg shadow-[0_10px_30px_rgb(0_0_0/0.18)] md:bottom-6 md:right-6"
    >
      <svg viewBox="0 0 56 56" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
        <circle cx="28" cy="28" r="25" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
        <motion.circle
          cx="28"
          cy="28"
          r="25"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          style={{ pathLength: progress }}
        />
      </svg>
      <ArrowUp className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5" strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
