"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { profile } from "@/content/profile";
import { EASE_OUT } from "@/lib/motion";

/**
 * Full-screen menu (DESIGN.md §2). A dark panel that grows out of the
 * "+ Menu" button as a circle; big numbered links to every section; contact
 * details and the live New Delhi time. Esc or Close shuts it; focus stays
 * inside while it is open and returns to the Menu button afterwards. The page
 * behind is made inert. The neuron cursor keeps working, inverted (see CSS).
 */

export const MENU_LINKS = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
] as const;

type Props = {
  open: boolean;
  onClose: () => void;
  /** where the circle grows from (the Menu button's centre, viewport px) */
  origin: { x: number; y: number };
  returnFocus: () => void;
};

const noop = () => () => {};
const isClient = () => true;
const isServer = () => false;

export function MenuOverlay({ open, onClose, origin, returnFocus }: Props) {
  const mounted = useSyncExternalStore(noop, isClient, isServer);
  const panelRef = useRef<HTMLDivElement>(null);

  // while open: page behind is inert, html is flagged (cursor colours), Esc + focus trap
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const main = document.querySelector("main");
    root.dataset.menu = "";
    if (main) main.inert = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusables = () =>
      [...(panelRef.current?.querySelectorAll<HTMLElement>("a[href], button") ?? [])];
    requestAnimationFrame(() => focusables()[0]?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
      if (e.key === "Tab") {
        const f = focusables();
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      delete root.dataset.menu;
      if (main) main.inert = false;
      document.body.style.overflow = prevOverflow;
      returnFocus();
    };
  }, [open, onClose, returnFocus]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onClose();
    // after the page is interactive again
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", `#${id}`);
    });
  };

  if (!mounted) return null;
  const at = `${origin.x}px ${origin.y}px`;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          key="menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="menu-panel fixed inset-0 z-[90] flex flex-col overflow-y-auto bg-ink text-bg"
          initial={{ clipPath: `circle(0px at ${at})` }}
          animate={{ clipPath: `circle(150vmax at ${at})` }}
          exit={{ clipPath: `circle(0px at ${at})` }}
          transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="flex min-h-full flex-col p-2 md:p-3">
            <div className="flex flex-1 flex-col px-4 py-4 md:px-6 md:py-5">
              {/* top row, mirroring the hero's */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-medium">{profile.name}</span>
                <button
                  type="button"
                  onClick={onClose}
                  className="group inline-flex h-10 items-center gap-2 rounded-full bg-bg pl-1.5 pr-5 text-[13px] text-ink"
                >
                  <span className="grid size-7 place-items-center rounded-full bg-ink text-bg transition-transform duration-300 group-hover:rotate-90">
                    <X size={14} strokeWidth={2} aria-hidden="true" />
                  </span>
                  Close
                </button>
              </div>

              <div className="mt-10 grid flex-1 gap-12 md:mt-6 md:grid-cols-12 md:items-end">
                {/* the links */}
                <nav aria-label="Sections" className="md:col-span-8">
                  <ol className="menu-links">
                    {MENU_LINKS.map((l, i) => (
                      <li key={l.id} className="overflow-hidden">
                        <motion.a
                          href={`#${l.id}`}
                          onClick={go(l.id)}
                          className="menu-link group flex items-baseline gap-4 py-1 md:gap-6"
                          initial={{ y: "105%" }}
                          animate={{ y: "0%" }}
                          exit={{ y: "105%", transition: { duration: 0.3, ease: [0.55, 0, 1, 0.45] } }}
                          transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.25 + i * 0.06 }}
                        >
                          <span className="w-8 font-mono text-label text-bg/50">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className="text-[clamp(44px,8.5vw,120px)] font-medium leading-[0.95] tracking-[-0.05em] transition-transform duration-500 ease-out-expo group-hover:translate-x-3">
                            {l.label}
                          </span>
                          <ArrowUpRight
                            className="size-[clamp(22px,3vw,40px)] -translate-x-2 opacity-0 transition-[opacity,translate] duration-500 ease-out-expo group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </motion.a>
                      </li>
                    ))}
                  </ol>
                </nav>

                {/* contact details */}
                <motion.div
                  className="flex flex-col gap-8 md:col-span-4 md:pb-3"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.55 }}
                >
                  <div>
                    <p className="mb-2 font-mono text-label uppercase text-bg/50">Get in touch</p>
                    <a
                      href={`mailto:${profile.email}`}
                      className="break-all text-[clamp(17px,1.6vw,22px)] underline decoration-bg/30 underline-offset-4 transition-colors hover:decoration-bg"
                    >
                      {profile.email}
                    </a>
                  </div>
                  <div>
                    <p className="mb-2 font-mono text-label uppercase text-bg/50">Based in</p>
                    <p className="text-[17px]">
                      {profile.location} · <DelhiTime />
                    </p>
                  </div>
                  <p className="inline-flex items-center gap-2 self-start rounded-full border border-bg/20 px-4 py-2 text-[13px]">
                    <span className="size-1.5 animate-pulse rounded-full bg-bg" aria-hidden="true" />
                    {profile.status}
                  </p>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

const fmt = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const everyFew = (cb: () => void) => {
  const id = setInterval(cb, 15000);
  return () => clearInterval(id);
};
function DelhiTime() {
  const t = useSyncExternalStore(everyFew, () => fmt.format(new Date()), () => "--:--");
  return <time>{t} IST</time>;
}
