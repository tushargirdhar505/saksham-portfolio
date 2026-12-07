"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** "user": with reduced motion on, Motion keeps fades but skips movement. */
export function Providers({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
