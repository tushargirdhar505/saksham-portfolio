"use client";

import { useEffect, useRef } from "react";
import { readTheme, subscribeTheme } from "@/lib/theme";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Custom cursor: a small dot with a lagging ring. Moving the mouse releases
 * neurons: small dots that drift away and fade, linked to each other (and to
 * the cursor) by thin synapse lines, echoing the brain in the hero.
 *
 * Mouse / trackpad only. With reduced motion: dot and ring, no trail.
 */

type Neuron = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  r: number;
  /** synapses: each new neuron links to the one before it and maybe one more */
  links: Neuron[];
};

const MAX = 90;
const SPAWN_EVERY = 14; // px of travel per new neuron
const LINK = 120; // a synapse breaks when it stretches past this, px

export function Cursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const canvas = canvasRef.current!;
    const dot = dotRef.current!;
    const ring = ringRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = prefersReducedMotion();
    const root = document.documentElement;
    // a data attribute, not a class: React owns <html className> and rewrites it on re-render
    root.dataset.cursor = "custom";

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth;
      h = innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let ink = "#111111";
    let dark = false;
    const readColors = () => {
      dark = readTheme() === "dark";
      ink =
        getComputedStyle(root).getPropertyValue("--ink").trim() ||
        (dark ? "#fff" : "#111");
    };
    readColors();
    const unsubTheme = subscribeTheme(readColors);

    const neurons: Neuron[] = [];
    const pos = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let last: { x: number; y: number } | null = null;
    let travel = 0;
    let hovering = false;
    let visible = false;
    let raf = 0;
    let prev = performance.now();

    const spawn = (x: number, y: number, dx: number, dy: number) => {
      if (neurons.length >= MAX) neurons.shift();
      const speed = Math.hypot(dx, dy) || 1;
      const ang = Math.random() * Math.PI * 2;
      const push = 25 + Math.random() * 45;
      const links: Neuron[] = [];
      const prevN = neurons[neurons.length - 1];
      if (prevN) links.push(prevN);
      // sometimes branch to an older neuron, so the trail reads as a network
      if (neurons.length > 4 && Math.random() < 0.45) {
        links.push(
          neurons[
            neurons.length -
              2 -
              Math.floor(Math.random() * Math.min(6, neurons.length - 2))
          ],
        );
      }
      neurons.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        // drift sideways from the path, a little against the motion
        vx: Math.cos(ang) * push - (dx / speed) * 12,
        vy: Math.sin(ang) * push - (dy / speed) * 12,
        life: 1,
        decay: 0.55 + Math.random() * 0.45, // per second
        r: 1.2 + Math.random() * 1.4,
        links,
      });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        ringPos.x = pos.x;
        ringPos.y = pos.y;
        dot.style.opacity = ring.style.opacity = "1";
      }
      if (!reduce) {
        if (last) {
          const dx = pos.x - last.x;
          const dy = pos.y - last.y;
          travel += Math.hypot(dx, dy);
          while (travel > SPAWN_EVERY) {
            travel -= SPAWN_EVERY;
            spawn(pos.x, pos.y, dx, dy);
          }
        }
        last = { x: pos.x, y: pos.y };
      }
      start();
    };

    const onOver = (e: PointerEvent) => {
      const t = e.target as Element | null;
      const next = !!t?.closest(
        "a, button, [role='button'], [role='switch'], label, summary",
      );
      if (next !== hovering) {
        hovering = next;
        ring.dataset.hover = String(next);
      }
    };

    // a hero element lifting off releases a small cluster of neurons (lib/assemble.ts)
    const onBurst = (e: Event) => {
      if (reduce) return;
      const { x, y, count } = (e as CustomEvent<{ x: number; y: number; count: number }>).detail;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2;
        spawn(x, y, Math.cos(ang) * -40, Math.sin(ang) * -40);
      }
      start();
    };

    const onLeave = () => {
      visible = false;
      last = null;
      dot.style.opacity = ring.style.opacity = "0";
    };

    const frame = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;

      // ring follows with a little lag
      const k = reduce ? 1 : 1 - Math.pow(0.0001, dt);
      ringPos.x += (pos.x - ringPos.x) * k;
      ringPos.y += (pos.y - ringPos.y) * k;
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;

      // neurons drift, slow down and fade
      for (let i = neurons.length - 1; i >= 0; i--) {
        const n = neurons[i];
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        n.vx *= 1 - 1.2 * dt;
        n.vy *= 1 - 1.2 * dt;
        n.life -= n.decay * dt;
        if (n.life <= 0) neurons.splice(i, 1);
      }

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = ink;
      ctx.fillStyle = ink;
      ctx.lineWidth = 0.6;

      // synapses: each neuron to the ones it linked to when it was born
      for (const a of neurons) {
        for (const b of a.links) {
          if (b.life <= 0) continue;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > LINK) continue;
          ctx.globalAlpha = (1 - d / LINK) * Math.min(a.life, b.life) * 0.45;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      // the cursor stays wired to the newest neuron
      const newest = neurons[neurons.length - 1];
      if (visible && newest) {
        const d = Math.hypot(newest.x - pos.x, newest.y - pos.y);
        if (d < LINK) {
          ctx.globalAlpha = (1 - d / LINK) * newest.life * 0.5;
          ctx.beginPath();
          ctx.moveTo(pos.x, pos.y);
          ctx.lineTo(newest.x, newest.y);
          ctx.stroke();
        }
      }
      for (const n of neurons) {
        ctx.globalAlpha = Math.min(1, n.life * 1.4) * 0.85;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * (0.6 + 0.4 * n.life), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // keep animating only while something is still moving
      const settled =
        neurons.length === 0 &&
        Math.abs(pos.x - ringPos.x) + Math.abs(pos.y - ringPos.y) < 0.1;
      raf = settled ? 0 : requestAnimationFrame(frame);
    };

    function start() {
      if (raf) return;
      prev = performance.now();
      raf = requestAnimationFrame(frame);
    }

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    addEventListener("resize", resize);
    addEventListener("neuron-burst", onBurst);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      removeEventListener("resize", resize);
      removeEventListener("neuron-burst", onBurst);
      unsubTheme();
      delete root.dataset.cursor;
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="cursor-layer pointer-events-none fixed inset-0 z-[100] hidden [@media(hover:hover)_and_(pointer:fine)]:block"
    >
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      <div
        ref={ringRef}
        className="cursor-ring absolute -left-[17px] -top-[17px] size-[34px] rounded-full border border-ink/50 opacity-0 transition-[opacity,scale,background-color,border-color] duration-300"
      />
      <div
        ref={dotRef}
        className="absolute -left-[3px] -top-[3px] size-1.5 rounded-full bg-ink opacity-0 transition-opacity duration-300"
      />
    </div>
  );
}
