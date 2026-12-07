"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Fragment,
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
} from "react";
import {
  isAssembled,
  isAssembledServer,
  subscribeAssembled,
} from "@/lib/assemble";
import { EASE_OUT } from "@/lib/motion";

/**
 * Centre headline (DESIGN.md §3). Line 1 cycles through `phrases` once the
 * hero has assembled. Change = melt: the old letters stretch, sag and blur
 * downward while a "liquid" SVG filter fuses them like wax; then the new
 * phrase condenses out of a blur into crisp letters.
 * Line 2 is a fixed two-tone tagline. Screen readers get `label` only.
 */
type Props = {
  phrases: readonly string[];
  tagline: { muted: string; ink: string };
  label: string;
  /** when the first phrase appears (load) */
  introDelay?: number;
  interval?: number;
};

const MELT = 1.0; // s, the old phrase melting
const MELT_END = MELT + 0.25; // longest drip incl. its delay; the new phrase starts after
const STAGGER = 0.025;

/** stable pseudo-random per letter, so drips differ but don't change on re-render */
const jitter = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export function RotatingHeadline({
  phrases,
  tagline,
  label,
  introDelay = 0.2,
  interval = 3800,
}: Props) {
  const reduce = useReducedMotion();
  const assembled = useSyncExternalStore(
    subscribeAssembled,
    isAssembled,
    isAssembledServer,
  );
  const [index, setIndex] = useState(0);
  const [melting, setMelting] = useState(false);
  const [cycled, setCycled] = useState(false);
  const filterId = `melt-${useId().replace(/:/g, "")}`;

  useEffect(() => {
    if (reduce || !assembled || phrases.length < 2) return;
    let off: ReturnType<typeof setTimeout>;
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      setMelting(true);
      setCycled(true);
      setIndex((i) => (i + 1) % phrases.length);
      clearTimeout(off);
      off = setTimeout(() => setMelting(false), MELT_END * 1000);
    }, interval);
    return () => {
      clearInterval(timer);
      clearTimeout(off);
    };
  }, [reduce, assembled, phrases.length, interval]);

  const phrase = phrases[index];
  // the new phrase condenses only after the old one has fully melted (and the filter is off)
  const enterDelay = cycled ? MELT_END + 0.05 : introDelay;

  return (
    <h1 className="text-center text-display font-medium">
      <span className="sr-only">{label}</span>

      {/* the "liquid" filter: blur, then sharpen the alpha so blurred letters fuse like wax */}
      <svg aria-hidden="true" className="absolute size-0">
        <filter id={filterId}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b" />
          <feColorMatrix
            in="b"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
          />
        </filter>
      </svg>

      <span aria-hidden="true" className="block">
        {/* line 1: rotating. Invisible copies of every phrase share one grid
            cell, so the line is always as tall as the longest phrase. */}
        <span
          className="grid [grid-template-areas:'s']"
          style={{ filter: melting ? `url(#${filterId})` : undefined }}
        >
          {phrases.map((p) => (
            <span key={p} className="invisible pb-[0.08em] [grid-area:s]">
              {p}
            </span>
          ))}
          <AnimatePresence initial={true}>
            <motion.span key={phrase} className="self-end [grid-area:s]">
              {phrase.split(" ").map((word, w, words) => {
                const before = words.slice(0, w).join(" ").length + (w ? 1 : 0);
                return (
                  <Fragment key={w}>
                    {w > 0 && " "}
                    <span className="inline-block pb-[0.08em] align-top">
                      {[...word].map((ch, c) => {
                        const n = before + c;
                        return (
                          <motion.span
                            key={c}
                            // The first phrase condenses in with a CSS animation, so it plays
                            // from the server HTML without waiting for JavaScript (fast
                            // Largest Contentful Paint). Later phrases use motion.
                            className={`inline-block origin-top ${cycled ? "" : "hero-condense"}`}
                            style={cycled ? undefined : { animationDelay: `${introDelay + n * STAGGER}s` }}
                            initial={cycled ? {
                              y: "-30%",
                              opacity: 0,
                              filter: "blur(14px)",
                              scaleY: 1.25,
                            } : false}
                            animate={{
                              y: "0%",
                              opacity: 1,
                              filter: "blur(0px)",
                              scaleY: 1,
                              transition: {
                                duration: 0.9,
                                ease: EASE_OUT,
                                delay: enterDelay + n * STAGGER,
                              },
                            }}
                            // melt: stretch down, sag, soften, drip away at slightly different speeds
                            exit={{
                              y: `${45 + jitter(n, 1) * 55}%`,
                              scaleY: 1.6 + jitter(n, 2) * 1.2,
                              scaleX: 0.85,
                              opacity: 0,
                              filter: "blur(6px)",
                              transition: {
                                duration: MELT * (0.75 + jitter(n, 3) * 0.25),
                                ease: [0.55, 0, 0.9, 0.45],
                                delay: jitter(n, 4) * 0.22,
                              },
                            }}
                          >
                            {ch}
                          </motion.span>
                        );
                      })}
                    </span>
                  </Fragment>
                );
              })}
            </motion.span>
          </AnimatePresence>
        </span>

        {/* line 2: fixed two-tone tagline */}
        <span className="hero-fade block pb-[0.08em]" style={{ animationDelay: `${introDelay + 0.2}s` }}>
          <span className="text-muted">{tagline.muted}</span> {tagline.ink}
        </span>
      </span>
    </h1>
  );
}
