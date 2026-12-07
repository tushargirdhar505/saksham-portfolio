/** Shared motion values (DESIGN.md §7 Motion). */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const EASE_OUT_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";

export const DUR = {
  hover: 0.2,
  ui: 0.45,
  reveal: 0.8,
} as const;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
