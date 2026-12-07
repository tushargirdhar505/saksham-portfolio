import { ThemeToggle } from "@/components/chrome/ThemeToggle";
import { Mark } from "@/components/ui/Mark";
import { Pill } from "@/components/ui/Pill";
import { profile } from "@/content/profile";
import { DropController } from "./DropController";
import { MenuButton } from "./MenuButton";
import { RotatingHeadline } from "./RotatingHeadline";

/**
 * Hero (DESIGN.md §2): a rounded frame on the surface colour, small elements
 * around the edges, the rotating headline in the centre, the soothing
 * background showing through. Every [data-drop] element takes part in the
 * load sequence: dropped in with gravity, flown home on the first cursor move
 * (DropController).
 */
export function Hero() {
  return (
    <section
      id="intro"
      aria-label="Introduction"
      className="h-dvh min-h-[600px] overflow-hidden p-2 md:p-3"
    >
      {/* See-through frame; a huge shadow paints the surface colour around it. */}
      <div
        data-frame
        className="relative flex h-full flex-col rounded-frame px-4 py-4 shadow-[0_0_0_100vmax_var(--surface)] md:px-6 md:py-5"
      >
        {/* ---------- top row ---------- */}
        <header className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 md:gap-3">
            <div data-drop>
              <a
                href="#intro"
                className="flex items-center gap-2 pr-2 text-[13px] font-medium"
                aria-label={`${profile.name}, home`}
              >
                <Mark />
                <span className="hidden sm:inline">{profile.name}</span>
              </a>
            </div>
            <div data-drop>
              <MenuButton />
            </div>
            <div data-drop className="hidden lg:block">
              <Pill className="gap-6 px-5">
                {profile.focus.map((f) => (
                  <span key={f}>{f}</span>
                ))}
              </Pill>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div data-drop className="hidden md:block">
              <Pill className="pl-1.5 pr-5">
                <span
                  className="relative grid size-7 place-items-center rounded-full bg-ink"
                  aria-hidden="true"
                >
                  <span className="absolute size-2 animate-ping rounded-full bg-bg/60" />
                  <span className="size-1.5 rounded-full bg-bg" />
                </span>
                {profile.status}
              </Pill>
            </div>
            <div data-drop>
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* ---------- centre ---------- */}
        <div className="relative z-10 flex flex-1 items-center justify-center">
          <div data-drop>
            <RotatingHeadline
              phrases={profile.rotating}
              tagline={profile.tagline}
              label={profile.headlineA11y}
              introDelay={0.2}
            />
          </div>
        </div>

        {/* ---------- bottom row ---------- */}
        <footer className="relative z-10 grid items-end gap-5 md:grid-cols-[1fr_auto_1fr]">
          <div
            data-drop
            className="flex max-w-[300px] flex-col gap-3 justify-self-start"
          >
            <span className="text-[11px] text-muted">{profile.eyebrow}</span>
            <p className="text-[15px] font-medium leading-snug tracking-[-0.01em]">
              {profile.statement}
            </p>
          </div>

          <div data-drop className="hidden justify-self-center md:block">
            <ScrollLine />
          </div>

          <ul
            className="flex flex-wrap gap-2 md:justify-self-end"
            aria-label="Focus areas"
          >
            {profile.tags.map((t) => (
              <li key={t} data-drop>
                <Pill variant="outline" className="px-5">
                  {t}
                </Pill>
              </li>
            ))}
          </ul>
        </footer>

        <DropController />
      </div>
    </section>
  );
}

/** Thin vertical line with a dot sliding down it; jumps to the next section. */
function ScrollLine() {
  return (
    <a
      href="#about"
      aria-label="Scroll to the next section"
      className="group relative block h-12 w-6"
    >
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-ink/80" />
      <span className="absolute left-1/2 top-0 size-[5px] -translate-x-1/2 animate-[scroll-dot_2.2s_cubic-bezier(0.65,0,0.35,1)_infinite] rounded-full bg-ink" />
    </a>
  );
}
