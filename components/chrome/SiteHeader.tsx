"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { MENU_LINKS } from "@/components/chrome/MenuOverlay";
import { ThemeToggle } from "@/components/chrome/ThemeToggle";
import { MenuButton } from "@/components/hero/MenuButton";
import { Mark } from "@/components/ui/Mark";
import { profile } from "@/content/profile";
import { isPastHero, isPastHeroServer, subscribeScroll } from "@/lib/scroll";

/**
 * The menu bar for every section below the hero (the hero has its own top
 * row). A floating pill bar that slides down once the hero scrolls away:
 * logo + name, the section you're in, the "+ Menu" button and the theme toggle.
 */
export function SiteHeader() {
  const shown = useSyncExternalStore(subscribeScroll, isPastHero, isPastHeroServer);
  const [current, setCurrent] = useState<string | null>(null);

  // which section is in the middle of the screen
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    MENU_LINKS.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const index = MENU_LINKS.findIndex((l) => l.id === current);

  return (
    <header
      className="site-header pointer-events-none fixed inset-x-0 top-0 z-[80] flex justify-center px-2 pt-2 md:px-3 md:pt-3"
      data-shown={shown}
      inert={!shown}
    >
      <div className="pointer-events-auto flex w-full max-w-[1280px] items-center justify-between gap-3 rounded-full border border-line bg-bg/80 py-1.5 pl-4 pr-1.5 shadow-[0_8px_30px_rgb(0_0_0/0.06)] backdrop-blur-xl md:pl-5">
        <a href="#intro" className="flex items-center gap-2 text-[13px] font-medium" aria-label={`${profile.name}, back to top`}>
          <Mark className="size-5" />
          <span className="hidden sm:inline">{profile.name}</span>
        </a>

        {/* the section you're in */}
        <p className="hidden items-center gap-3 font-mono text-label uppercase text-muted md:flex" aria-live="polite">
          {index >= 0 && (
            <>
              <span>({String(index + 1).padStart(2, "0")})</span>
              <span className="text-ink">{MENU_LINKS[index].label}</span>
            </>
          )}
        </p>

        <div className="flex items-center gap-2">
          <MenuButton />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
