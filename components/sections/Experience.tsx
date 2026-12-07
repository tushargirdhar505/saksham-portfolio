"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import { experience, highlights } from "@/content/sections";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";

/** (03) Experience: a timeline whose line draws in as you scroll, then highlights. */
export function Experience() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const draw = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="experience" aria-label="Experience" className="section">
      <SectionHead index="03" label="Experience" muted="Where I've" ink="worked" />

      <ol ref={ref} className="relative ml-1.5 md:ml-0">
        {/* the line: a faint track, and the ink line drawing over it */}
        <span className="absolute bottom-2 left-0 top-2 w-px bg-line md:left-[calc(25%-0.5px)]" aria-hidden="true" />
        <motion.span
          style={{ scaleY: draw }}
          className="absolute bottom-2 left-0 top-2 w-px origin-top bg-ink md:left-[calc(25%-0.5px)]"
          aria-hidden="true"
        />

        {experience.map((job, i) => (
          <Reveal as="li" key={job.company} delay={i * 0.08} className="relative pb-16 pl-8 last:pb-2 md:grid md:grid-cols-4 md:pl-0">
            <span
              className="absolute left-0 top-2 size-3 -translate-x-1/2 rounded-full border border-ink bg-bg md:left-1/4"
              aria-hidden="true"
            />
            <p className="mb-3 font-mono text-label uppercase text-muted md:mb-0 md:pr-10 md:pt-2 md:text-right">
              {job.dates}
            </p>
            <div className="md:col-span-3 md:pl-12">
              <h3 className="text-[clamp(22px,2.6vw,36px)] font-medium leading-tight tracking-[-0.03em]">
                {job.role}
              </h3>
              <p className="mt-1 text-[15px] text-muted">
                {job.company}
                {"where" in job && <> · {job.where}</>}
              </p>
              <ul className="mt-5 max-w-[62ch] space-y-3">
                {job.points.map((pt) => (
                  <li key={pt} className="flex gap-3 text-[16px] leading-relaxed">
                    <span className="mt-[0.7em] size-1 shrink-0 rounded-full bg-muted" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </ol>

      <div className="mt-20 grid gap-4 md:mt-28 md:grid-cols-3">
        {highlights.map((h, i) => (
          <Reveal key={h.title} delay={i * 0.08}>
            <div className="h-full rounded-card border border-line bg-bg/70 p-6 backdrop-blur-md transition-colors duration-300 hover:border-ink/30">
              <p className="font-mono text-label uppercase text-muted">Highlight</p>
              <p className="mt-4 text-[19px] font-medium leading-snug">{h.title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{h.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
