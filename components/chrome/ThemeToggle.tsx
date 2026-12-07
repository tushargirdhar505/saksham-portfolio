"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { applyTheme, hasSavedTheme, readTheme, subscribeTheme, type Theme } from "@/lib/theme";
import { EASE_OUT_CSS, prefersReducedMotion } from "@/lib/motion";
import { PixelIcon } from "./pixelIcon";
import styles from "./ThemeToggle.module.css";

const getServerTheme = (): Theme | null => null;

export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, getServerTheme);
  const btnRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const iconRef = useRef<PixelIcon | null>(null);

  // pixel icon: first draw is static, later changes animate
  useEffect(() => {
    const icon = new PixelIcon(canvasRef.current!);
    iconRef.current = icon;
    return () => icon.destroy();
  }, []);

  useEffect(() => {
    if (!theme || !iconRef.current) return;
    const icon = iconRef.current;
    icon.show(theme === "dark" ? "moon" : "sun", icon.current !== null && !prefersReducedMotion());
  }, [theme]);

  // follow the device setting until the visitor picks a theme
  useEffect(() => {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (!hasSavedTheme()) applyTheme(mq.matches ? "dark" : "light", false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = () => {
    const next: Theme = readTheme() === "dark" ? "light" : "dark";
    if (!document.startViewTransition || prefersReducedMotion() || document.hidden) {
      applyTheme(next, true);
      return;
    }

    // the new theme spreads out in a circle from the toggle
    const r = btnRef.current!.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    const transition = document.startViewTransition(() => applyTheme(next, true));
    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 750, easing: EASE_OUT_CSS, pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {}); // a skipped transition still applies the theme
  };

  return (
    <button
      ref={btnRef}
      type="button"
      role="switch"
      aria-checked={theme === "dark"}
      aria-label="Dark mode"
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
      className={`${styles.toggle} ${className}`}
    >
      <span className={styles.knob} aria-hidden="true">
        <canvas ref={canvasRef} className={styles.icon} />
      </span>
    </button>
  );
}
