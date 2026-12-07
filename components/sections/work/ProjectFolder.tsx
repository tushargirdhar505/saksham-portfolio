"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import type { Project } from "@/content/sections";
import { ProjectDialog } from "./ProjectDialog";
import s from "./ProjectFolder.module.css";

/**
 * Work (DESIGN.md §8): a dark folder, held in the centre of the screen while
 * you scroll through the section (sticky). Scrolling opens it: the front
 * flap folds down toward you, the project cards rise out of it, fan out, and
 * settle in a row (a fanned hand of cards on phones). Click a card to open
 * it and read about that project. Clicking the folder jumps to "open".
 */

type Dims = { vw: number; vh: number };

// scroll progress through the section where each phase happens
const OPEN = [0.02, 0.24]; // front flap folds down
const RISE = [0.14, 0.5]; // cards come up out of the folder, fanning
const SETTLE = [0.5, 0.8]; // cards land in their final layout; folder steps back
const FOLDER_END_Y = 0.25; // where the folder ends up (fraction of the screen height below centre)
const endScale = (vw: number) => (vw < 768 ? 0.55 : 0.6);

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const phase = (v: number, [a, b]: number[]) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** sizes in px for the current viewport */
function sizes({ vw, vh }: Dims) {
  const narrow = vw < 768;
  const folderW = Math.min(560, vw * 0.86, vh * 0.95);
  const cardW = narrow ? Math.min(230, vw * 0.54) : Math.min(260, (vw - 160) / 3.3, vh * 0.34);
  return { narrow, folderW, folderH: folderW * (390 / 560), cardW, cardH: cardW * 1.34 };
}

export function ProjectFolder({ projects }: { projects: Project[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: wrapRef, offset: ["start start", "end end"] });

  // viewport size, as motion values (so the scroll transforms follow resizes)
  const vw = useMotionValue(1280);
  const vh = useMotionValue(800);
  const [, setRev] = useState(0); // re-render with the real sizes once mounted / on resize
  useEffect(() => {
    const on = () => {
      vw.set(innerWidth);
      vh.set(innerHeight);
      setRev((r) => r + 1);
    };
    on();
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  }, [vw, vh]);
  const sz = sizes({ vw: vw.get(), vh: vh.get() });

  // folder: the flap folds down; once the cards are out, it steps back and down
  const flap = useTransform(p, (v) => `perspective(1100px) rotateX(${-64 * phase(v, OPEN)}deg)`);
  const folderY = useTransform([p, vh], ([v, h]: number[]) => mix(0, h * FOLDER_END_Y, phase(v, SETTLE)));
  const folderScale = useTransform([p, vw], ([v, w]: number[]) => mix(1, endScale(w), phase(v, SETTLE)));
  const hintOpacity = useTransform(p, [0, 0.08], [1, 0]);

  const [open, setOpen] = useState<number | null>(null);
  const [settled, setSettled] = useState(false);
  const focusCard = useRef(false); // opened from the flap: hand focus to the first card once it lands
  useMotionValueEvent(p, "change", (v) => {
    const now = v > 0.62;
    setSettled(now);
    if (now && focusCard.current) {
      focusCard.current = false;
      // after this render makes the cards tabbable
      requestAnimationFrame(() =>
        wrapRef.current?.querySelector<HTMLElement>(`.${s.card}`)?.focus({ preventScroll: true }),
      );
    }
  });

  const jumpOpen = () => {
    focusCard.current = true;
    const el = wrapRef.current!;
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (el.offsetHeight - innerHeight) * 0.85, behavior: "smooth" });
  };

  return (
    <div ref={wrapRef} className={s.wrap}>
      <div className={s.sticky}>
        <div className={s.scene}>
          {/* ---------- the folder ---------- */}
          <motion.div
            className={s.folder}
            style={{ width: sz.folderW, height: sz.folderH, y: folderY, scale: folderScale }}
          >
            {/* back panel, with the tab on the right */}
            <svg className={s.back} viewBox="0 0 560 390" aria-hidden="true">
              <defs>
                <linearGradient id="fd-back" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#2c2c2e" />
                  <stop offset="1" stopColor="#0f0f10" />
                </linearGradient>
                <linearGradient id="fd-edge" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
                  <stop offset="0.25" stopColor="#fff" stopOpacity="0.08" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0 62 Q0 42 20 42 L300 42 C318 42 322 34 328 22 C334 8 340 4 356 4 L538 4 Q558 4 558 24 L558 370 Q558 390 538 390 L20 390 Q0 390 0 370 Z"
                fill="url(#fd-back)"
                stroke="url(#fd-edge)"
                strokeWidth="2"
              />
            </svg>
            <ArrowDownRight className={s.backArrow} strokeWidth={1.5} aria-hidden="true" />
            <Mark className={s.backMark} />

            {/* ---------- the cards, inside the folder ---------- */}
            {projects.map((pr, i) => (
              <Card
                key={pr.slug}
                i={i}
                n={projects.length}
                project={pr}
                p={p}
                vw={vw}
                vh={vh}
                sz={sz}
                onOpen={() => setOpen(i)}
                interactive={settled}
              />
            ))}

            {/* front flap, with the tab on the left; folds down toward you */}
            <motion.button
              type="button"
              className={s.front}
              style={{ transform: flap }}
              onClick={jumpOpen}
              tabIndex={settled ? -1 : 0}
            >
              <span className="sr-only">Open the folder: </span>
              <svg viewBox="0 0 560 390" aria-hidden="true" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="fd-front" x1="0" y1="0" x2="0.3" y2="1">
                    <stop offset="0" stopColor="#262628" />
                    <stop offset="1" stopColor="#0c0c0d" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 130 Q0 110 20 110 L190 110 C208 110 212 102 218 90 C224 76 230 72 246 72 L540 72 Q558 72 558 90 L558 372 Q558 390 540 390 L18 390 Q0 390 0 372 Z"
                  fill="url(#fd-front)"
                  stroke="url(#fd-edge)"
                  strokeWidth="1.5"
                />
              </svg>
              <span className={s.frontText}>
                <span className={s.meta}>
                  {profile.name} <i>|</i> {profile.role} <i>|</i> {profile.location.split(",")[0]}
                </span>
                <span className={s.word}>Projects</span>
              </span>
              <span className={s.count}>{String(projects.length).padStart(2, "0")} inside</span>
              <span className={s.year}>2023 — 2026</span>
            </motion.button>
          </motion.div>

          <motion.p className={s.hint} style={{ opacity: hintOpacity }} aria-hidden="true">
            Scroll to open
          </motion.p>
        </div>
      </div>

      <ProjectDialog project={open === null ? null : projects[open]} n={(open ?? 0) + 1} onClose={() => setOpen(null)} />
    </div>
  );
}

/* ---------- one project card ---------- */

const PAPERS = ["#f3efe6", "#e4ecf5", "#e6efe0"];

function Card({
  i,
  n,
  project,
  p,
  vw,
  vh,
  sz,
  onOpen,
  interactive,
}: {
  i: number;
  n: number;
  project: Project;
  p: MotionValue<number>;
  vw: MotionValue<number>;
  vh: MotionValue<number>;
  sz: ReturnType<typeof sizes>;
  onOpen: () => void;
  interactive: boolean;
}) {
  const c = i - (n - 1) / 2; // -1, 0, 1

  // one function gives the card's pose for a scroll position
  const pose = (v: number, d: Dims) => {
    const z = sizes(d);
    const rise = phase(v, RISE);
    const settle = phase(v, SETTLE);
    // in the folder: tucked behind the flap, tops peeking out
    const inX = c * 34;
    const inY = z.folderH * 0.1 + Math.abs(c) * 6;
    const inR = c * 4;
    // risen: high above the folder, fanned
    const upX = c * z.cardW * 0.62;
    const upY = -d.vh * 0.26 - (1 - Math.abs(c)) * 18;
    const upR = c * 13;
    // settled: a row (wide) or a fanned hand of cards (narrow)
    const endX = z.narrow ? c * d.vw * 0.16 : c * (z.cardW + 28);
    const endY = z.narrow ? -d.vh * 0.12 + Math.abs(c) * 14 : -d.vh * 0.14 + (c === 0 ? -10 : 6);
    const endR = z.narrow ? c * 7 : [-2.5, 1, 2][i % 3];
    // the folder steps back and down while the cards settle; cancel that out
    const folderY = mix(0, d.vh * FOLDER_END_Y, settle);
    const folderS = mix(1, endScale(d.vw), settle);
    const x = mix(mix(inX, upX, rise), endX, settle);
    const y = mix(mix(inY, upY, rise), endY, settle);
    return {
      x: x / folderS,
      y: (y - folderY) / folderS,
      r: mix(mix(inR, upR, rise), endR, settle),
      s: 1 / folderS,
    };
  };
  const x = useTransform([p, vw, vh], ([v, w, h]: number[]) => pose(v, { vw: w, vh: h }).x);
  const y = useTransform([p, vw, vh], ([v, w, h]: number[]) => pose(v, { vw: w, vh: h }).y);
  const rotate = useTransform([p, vw, vh], ([v, w, h]: number[]) => pose(v, { vw: w, vh: h }).r);
  const scale = useTransform([p, vw, vh], ([v, w, h]: number[]) => pose(v, { vw: w, vh: h }).s);

  return (
    <motion.button
      type="button"
      className={s.card}
      style={{
        width: sz.cardW,
        height: sz.cardH,
        marginLeft: -sz.cardW / 2,
        marginTop: -sz.cardH / 2,
        x,
        y,
        rotate,
        scale,
        zIndex: c === 0 ? 3 : 2,
      }}
      data-interactive={interactive}
      onClick={onOpen}
      tabIndex={interactive ? 0 : -1}
    >
      <span className={s.cardInner} style={{ background: PAPERS[i % PAPERS.length] }}>
      <span className={s.cardTop}>
        <span className={s.cardNo}>{String(i + 1).padStart(2, "0")}</span>
        {project.badge && <span className={s.cardBadge}>{project.badge}</span>}
      </span>
      <span className={s.cardTitle}>{project.title}</span>
      <span className={s.cardKind}>{project.kind}</span>
      <span className={s.cardStack}>
        {project.stack.slice(0, 4).map((t) => (
          <span key={t}>{t}</span>
        ))}
      </span>
      <span className={s.cardOpen}>
        Open <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
      </span>
      </span>
    </motion.button>
  );
}

function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path d="M10 3 L17 16 L3 16 Z" fill="currentColor" />
    </svg>
  );
}
