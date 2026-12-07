"use client";

import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Pill } from "@/components/ui/Pill";
import { profile } from "@/content/profile";
import { Reveal } from "./Reveal";

/** (05) Contact: huge two-tone line, email (click to copy), links, footer with New Delhi time. */
export function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      location.href = `mailto:${profile.email}`;
    }
  };
  const links = Object.entries(profile.links).filter(([, url]) => url);

  return (
    <section id="contact" aria-label="Contact" className="section pb-0">
      <Reveal>
        <div className="mb-10 flex items-center gap-4 font-mono text-label uppercase text-muted">
          <span>(05)</span>
          <span>Contact</span>
          <span className="h-px flex-1 bg-line" />
        </div>
      </Reveal>

      <Reveal delay={0.05}>
        <h2 className="text-[clamp(56px,11vw,176px)] font-medium leading-[0.92] tracking-[-0.055em]">
          <span className="block text-muted">Let&apos;s build</span>
          <span className="block">something.</span>
        </h2>
      </Reveal>

      <Reveal delay={0.1} className="mt-12 flex flex-wrap items-center gap-3 md:mt-16">
        <Pill as="a" href={`mailto:${profile.email}`} variant="solid" className="h-12 px-6 text-[15px]">
          {profile.email}
          <ArrowUpRight className="size-4" strokeWidth={1.75} />
        </Pill>
        <Pill
          as="button"
          type="button"
          onClick={copy}
          variant="outline"
          className="h-12 px-5 text-[15px]"
          aria-live="polite"
        >
          {copied ? <Check className="size-4" strokeWidth={1.75} /> : <Copy className="size-4" strokeWidth={1.75} />}
          {copied ? "Copied" : "Copy email"}
        </Pill>
        {links.map(([name, url]) => (
          <Pill key={name} as="a" href={url} target="_blank" rel="noreferrer" variant="outline" className="h-12 px-5 text-[15px] capitalize">
            {name}
            <ArrowUpRight className="size-4" strokeWidth={1.75} />
          </Pill>
        ))}
      </Reveal>

      <footer className="mt-28 flex flex-wrap items-center justify-between gap-4 border-t border-line py-6 text-[13px] text-muted md:mt-40">
        <span>
          © <Year /> {profile.name}
        </span>
        <span className="font-mono text-label uppercase">
          {profile.location} · <DelhiTime />
        </span>
        <a href="#intro" className="flex items-center gap-2 text-ink">
          Back to top
          <ArrowUp className="size-4" strokeWidth={1.75} />
        </a>
      </footer>
    </section>
  );
}

const fmt = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const subscribeMinute = (cb: () => void) => {
  const id = setInterval(cb, 15000);
  return () => clearInterval(id);
};
const delhiNow = () => fmt.format(new Date());

const noop = () => () => {};
/** the current year, read in the browser (the server prerender can't read the clock) */
function Year() {
  const year = useSyncExternalStore(noop, () => new Date().getFullYear(), () => null);
  return <>{year}</>;
}

/** live local time in New Delhi (blank on the server, so it never mismatches) */
function DelhiTime() {
  const time = useSyncExternalStore(subscribeMinute, delhiNow, () => "--:--");
  return <time suppressHydrationWarning>{time} IST</time>;
}
