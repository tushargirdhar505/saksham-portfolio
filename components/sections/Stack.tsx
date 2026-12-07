import { marquee, skills } from "@/content/sections";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";

/** (04) Stack: two slow marquees going opposite ways (pause on hover), then grouped pills. */
export function Stack() {
  return (
    <section id="stack" aria-label="Stack" className="section">
      <SectionHead index="04" label="Stack" muted="Tools I" ink="build with" />

      <div className="-mx-5 mb-16 space-y-3 overflow-hidden md:-mx-10 md:mb-24" aria-hidden="true">
        {marquee.map((row, r) => (
          <div key={r} className="marquee group flex w-max" data-reverse={r % 2 === 1}>
            {[0, 1].map((copy) => (
              <ul key={copy} className="flex shrink-0 gap-3 pr-3">
                {row.map((item) => (
                  <li
                    key={item}
                    className={`whitespace-nowrap rounded-full px-6 py-3 text-[clamp(18px,2vw,26px)] font-medium tracking-[-0.02em] ${
                      r === 0 ? "bg-ink text-bg" : "border border-ink/20 bg-bg/60 backdrop-blur-sm"
                    }`}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>

      <div className="grid gap-x-10 gap-y-10 md:grid-cols-2">
        {skills.map((g, i) => (
          <Reveal key={g.group} delay={(i % 2) * 0.06}>
            <h3 className="mb-4 flex items-center gap-3 font-mono text-label uppercase text-muted">
              <span>{String(i + 1).padStart(2, "0")}</span>
              {g.group}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {g.items.map((s) => (
                <li
                  key={s}
                  className="rounded-full border border-ink/15 bg-bg/60 px-3.5 py-2 text-[14px] backdrop-blur-sm transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-bg"
                >
                  {s}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
