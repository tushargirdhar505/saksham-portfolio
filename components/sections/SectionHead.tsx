import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

/** Section opener: (01) mono index + label on a hairline, then a big two-tone title. */
export function SectionHead({
  index,
  label,
  muted,
  ink,
  aside,
}: {
  index: string;
  label: string;
  muted: string;
  ink: string;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-14 md:mb-20">
      <Reveal>
        <div className="mb-8 flex items-center gap-4 font-mono text-label uppercase text-muted">
          <span>({index})</span>
          <span>{label}</span>
          <span className="h-px flex-1 bg-line" />
        </div>
      </Reveal>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <Reveal delay={0.05}>
          <h2 className="max-w-[16ch] text-h2 font-medium">
            <span className="text-muted">{muted}</span> {ink}
          </h2>
        </Reveal>
        {aside}
      </div>
    </div>
  );
}
