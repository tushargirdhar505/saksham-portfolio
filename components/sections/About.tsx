import { about } from "@/content/sections";
import { Counter } from "./Counter";
import { Reveal } from "./Reveal";
import { ScrollWords } from "./ScrollWords";

/** (01) About: statement that inks in word by word, education card, counting stats. */
export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section">
      <div className="mb-10 flex items-center gap-4 font-mono text-label uppercase text-muted">
        <span>(01)</span>
        <span id="about-title">About</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <ScrollWords
        text={about.statement}
        className="max-w-[24ch] text-[clamp(30px,4.6vw,68px)] font-medium leading-[1.06] tracking-[-0.035em] md:max-w-[22ch]"
      />

      <div className="mt-16 grid gap-10 md:mt-24 md:grid-cols-12">
        <Reveal className="md:col-span-5">
          <p className="max-w-[38ch] text-[17px] leading-relaxed text-muted">{about.detail}</p>
          <div className="mt-8 rounded-card border border-line bg-bg/70 p-6 backdrop-blur-md">
            <p className="font-mono text-label uppercase text-muted">Education · {about.education.dates}</p>
            <p className="mt-3 text-[19px] font-medium leading-snug">{about.education.degree}</p>
            <p className="mt-1 text-[15px] text-muted">{about.education.school}</p>
          </div>
        </Reveal>

        <dl className="grid grid-cols-3 gap-4 self-end md:col-span-6 md:col-start-7">
          {about.stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08} className="flex flex-col-reverse border-t border-line pt-4">
              <dt className="mt-3 text-[13px] leading-snug text-muted">{s.label}</dt>
              <dd className="text-[clamp(40px,5.5vw,76px)] font-medium leading-none tracking-[-0.05em]">
                <Counter value={s.value} suffix={s.suffix} />
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
