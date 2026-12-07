"use client";

import type MatterJs from "matter-js";
import { animate } from "motion";
import { useEffect, useState } from "react";
import {
  DROP_PENDING,
  NO_DROP_QUERY,
  neuronBurst,
  setAssembled,
  startAssemble,
} from "@/lib/assemble";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Hero load sequence (replaces the plain fade-in):
 * 1. Every [data-drop] element in the hero falls into the screen with real
 *    gravity (matter-js) and lands in a pile at the bottom of the frame.
 * 2. The first cursor move (or tap, scroll, key press) sends each element
 *    flying back to its place along an arc, releasing a burst of neurons.
 *
 * Reduced motion, or a page opened already scrolled: no drop, everything in place.
 */

type Item = {
  el: HTMLElement;
  body: MatterJs.Body;
  cx: number;
  cy: number;
  shown: boolean;
};

const MIN_DROP_MS = 1300; // let the pile land before it can be assembled
const THROW = 14; // starting fall speed (px per 1/60 s)

export function DropController() {
  const [hint, setHint] = useState<null | "mouse" | "touch">(null);

  useEffect(() => {
    const root = document.documentElement;
    const hero = document.getElementById("intro");
    const frame = hero?.querySelector<HTMLElement>("[data-frame]");
    const els = hero
      ? [...hero.querySelectorAll<HTMLElement>("[data-drop]")].filter(
          (el) => el.getBoundingClientRect().width > 0,
        )
      : [];

    const finish = () => {
      delete root.dataset[DROP_PENDING];
      setAssembled(true);
    };
    if (
      !frame ||
      els.length === 0 ||
      prefersReducedMotion() ||
      matchMedia(NO_DROP_QUERY).matches ||
      scrollY > 40
    ) {
      finish();
      return;
    }

    // the physics engine loads only when the drop runs (phones never need it)
    type Engine = typeof MatterJs;
    const drop = (Matter: Engine) => {
      /* ---------- physics world: floor and walls = the frame ---------- */
      const f = frame.getBoundingClientRect();
      const engine = Matter.Engine.create({
        gravity: { x: 0, y: 1, scale: 0.0016 },
      });
      const T = 400;
      Matter.Composite.add(engine.world, [
        Matter.Bodies.rectangle(
          f.left + f.width / 2,
          f.bottom - 8 + T / 2,
          f.width + T * 2,
          T,
          { isStatic: true },
        ),
        Matter.Bodies.rectangle(f.left + 8 - T / 2, f.top - 2000, T, 6000, {
          isStatic: true,
        }),
        Matter.Bodies.rectangle(f.right - 8 + T / 2, f.top - 2000, T, 6000, {
          isStatic: true,
        }),
      ]);

      const rand = (a: number, b: number) => a + Math.random() * (b - a);
      // spawn one above the other, never overlapping (overlaps make the engine
      // shove bodies apart hard enough to fling them far off the screen)
      // and biggest first, so the headline lands early and the small pills
      // rain onto it
      let ceiling = -40;
      const area = (el: HTMLElement) => el.offsetWidth * el.offsetHeight;
      const items: Item[] = [...els]
        .sort((a, b) => area(b) - area(a))
        .map((el) => {
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const x = Math.min(
            Math.max(cx + rand(-80, 80), f.left + r.width / 2 + 10),
            f.right - r.width / 2 - 10,
          );
          const reach = Math.hypot(r.width, r.height) / 2; // covers any rotation
          const y = ceiling - reach - rand(0, 120);
          ceiling = y - reach - 10;
          const body = Matter.Bodies.rectangle(x, y, r.width, r.height, {
            chamfer: { radius: Math.min(r.height / 2, 18) },
            restitution: 0.32,
            friction: 0.45,
            frictionAir: 0.008,
            density: 0.002,
            angle: rand(-0.5, 0.5),
          });
          Matter.Body.setAngularVelocity(body, rand(-0.04, 0.04));
          // thrown in, not dropped from rest: the whole column keeps its spacing
          // but reaches the screen in a fraction of the time
          Matter.Body.setVelocity(body, { x: 0, y: THROW });
          el.style.willChange = "transform";
          return { el, body, cx, cy, shown: true };
        });
      Matter.Composite.add(
        engine.world,
        items.map((it) => it.body),
      );

      // Each element stays hidden until its centre has fallen onto the screen,
      // so its text is first painted in view. That keeps it a Largest
      // Contentful Paint candidate: Chrome scores text only at its first paint,
      // and text first painted off-screen never counts (the page then reports
      // no LCP at all, and Lighthouse scores performance 0).
      const paint = () => {
        for (const it of items) {
          const { x, y } = it.body.position;
          it.el.style.transform = `translate(${x - it.cx}px, ${y - it.cy}px) rotate(${it.body.angle}rad)`;
          const show = y > 0;
          if (show !== it.shown) {
            it.shown = show;
            it.el.style.visibility = show ? "" : "hidden";
          }
        }
      };
      paint();
      delete root.dataset[DROP_PENDING]; // placed above the screen; now let them show

      let raf = 0;
      let still = 0; // frames in a row with the whole pile at rest
      let last = performance.now();
      const t0 = last;
      const step = (now: number) => {
        Matter.Engine.update(engine, Math.min(now - last, 32));
        last = now;
        paint();
        // once the pile has come to rest, stop until the visitor assembles it
        const resting = items.every(
          (it) =>
            it.body.speed < 0.05 && Math.abs(it.body.angularSpeed) < 0.002,
        );
        still = resting ? still + 1 : 0;
        if (now - t0 > MIN_DROP_MS && still > 30) return;
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);

      const touch = !matchMedia("(hover: hover) and (pointer: fine)").matches;
      const hintTimer = setTimeout(
        () => setHint(touch ? "touch" : "mouse"),
        MIN_DROP_MS,
      );

      /* ---------- assemble: fly home along an arc, releasing neurons ---------- */
      let state: "dropped" | "assembling" = "dropped";
      let pointer = { x: innerWidth / 2, y: innerHeight / 2 };
      let pending = 0;

      const assemble = () => {
        if (state !== "dropped") return;
        const wait = MIN_DROP_MS - (performance.now() - t0);
        if (wait > 0) {
          clearTimeout(pending);
          pending = window.setTimeout(assemble, wait);
          return;
        }
        state = "assembling";
        startAssemble();
        cancelAnimationFrame(raf);
        clearTimeout(hintTimer);
        setHint(null);
        removeTriggers();

        // nearest to the cursor lifts off first
        const order = [...items].sort(
          (a, b) =>
            Math.hypot(
              a.body.position.x - pointer.x,
              a.body.position.y - pointer.y,
            ) -
            Math.hypot(
              b.body.position.x - pointer.x,
              b.body.position.y - pointer.y,
            ),
        );
        let done = 0;
        order.forEach((it, i) => {
          const dx = it.body.position.x - it.cx;
          const dy = it.body.position.y - it.cy;
          const a = it.body.angle;
          const lift = Math.min(160, 60 + Math.abs(dy) * 0.25);
          const delay = i * 0.07;
          it.el.style.visibility = ""; // anything still above the screen flies in from there
          setTimeout(
            () => neuronBurst(it.body.position.x, it.body.position.y, 10),
            delay * 1000,
          );
          animate(0, 1, {
            type: "spring",
            stiffness: 90,
            damping: 13,
            mass: 0.9,
            delay,
            onUpdate: (v) => {
              const k = 1 - v;
              const arc = Math.sin(Math.min(v, 1) * Math.PI) * lift; // fly up, then settle in
              it.el.style.transform = `translate(${dx * k}px, ${dy * k - arc}px) rotate(${a * k}rad)`;
            },
            onComplete: () => {
              it.el.style.transform = "";
              it.el.style.visibility = "";
              it.el.style.willChange = "";
              if (++done === items.length) {
                Matter.Engine.clear(engine);
                setAssembled(true);
              }
            },
          });
        });
      };

      const onMove = (e: PointerEvent) => {
        pointer = { x: e.clientX, y: e.clientY };
        assemble();
      };
      const onAny = () => assemble();
      const triggers: [string, EventListener][] = [
        ["pointermove", onMove as EventListener],
        ["pointerdown", onMove as EventListener],
        ["keydown", onAny],
        ["wheel", onAny],
        ["touchstart", onAny],
        ["scroll", onAny],
        ["resize", onAny],
      ];
      const removeTriggers = () =>
        triggers.forEach(([t, h]) => removeEventListener(t, h));
      triggers.forEach(([t, h]) => addEventListener(t, h, { passive: true }));

      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(hintTimer);
        clearTimeout(pending);
        removeTriggers();
        Matter.Engine.clear(engine);
        for (const it of items) {
          it.el.style.transform = "";
          it.el.style.willChange = "";
          it.el.style.visibility = "";
        }
        delete root.dataset[DROP_PENDING];
      };
    };

    let stop: (() => void) | undefined;
    let dead = false;
    import("matter-js").then(({ default: Matter }) => {
      if (!dead) stop = drop(Matter);
    });
    return () => {
      dead = true;
      stop?.();
      delete root.dataset[DROP_PENDING];
    };
  }, []);

  return (
    <p
      aria-hidden="true"
      className={`pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 font-mono text-label uppercase text-muted transition-opacity duration-700 ${
        hint ? "opacity-100" : "opacity-0"
      }`}
    >
      <span className="inline-flex items-center gap-2">
        <span className="size-1.5 animate-pulse rounded-full bg-ink" />
        {hint === "touch" ? "Tap to assemble" : "Move your cursor"}
      </span>
    </p>
  );
}
