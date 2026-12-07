# Saksham Bhambri — Design Direction (v1, for approval)

Supersedes the look in DRAFT-PLAN.md. Stack: Next.js App Router, TypeScript, Tailwind, Motion, GSAP ScrollTrigger, React Three Fiber, Lucide.

## 1. Concept: "Signal"

A calm, gallery-white (or deep-black) stage. In the middle, a brain made of neurons
quietly fires. Everything around it is small, precise and arranged around the edges, like
labels on a lab instrument. When you scroll, the brain lets go: its neurons scatter
into a faint field that stays behind the rest of the site. The idea is that one mind
breaks out into many pieces of work.

Mood: precise, quiet, alive. Little colour, a lot of white space, one moving centrepiece.

## 2. Hero layout (mapped from the reference)

```
┌───────────────────────────────────────────────────────────────────────┐  ← page bg = secondary
│ ╭───────────────────────────────────────────────────────────────────╮ │
│ │ [mark] Saksham Bhambri  (● + Menu) (AI Engineering · LLM Apps)    │ │  ← top row
│ │                                        (Available for work)[◐ ▢] │ │  ← status pill + toggle
│ │                                                                   │ │
│ │                    · ·  neuron brain  · ·                         │ │
│ │                  Saksham Bhambri                                  │ │  ← rotating line, ink
│ │               Engineer that ships                                 │ │  ← grey part + ink part
│ │                    · ·              · ·                           │ │
│ │                                                                   │ │
│ │ AI ENGINEER · NEW DELHI          │            (LLMs) (RAG) (Agents)│ │  ← bottom row
│ │ Building LLM products that       │                                │ │
│ │ people actually use.         scroll line                          │ │
│ ╰───────────────────────────────────────────────────────────────────╯ │
└───────────────────────────────────────────────────────────────────────┘
```

- **Frame:** the hero sits in a rounded card (radius 20px) inset 12px from the viewport, on the
  secondary colour, just like the reference. Below the hero the frame opens up into the page.
- **Top-left:** small logo mark (SB monogram) and name; a black "+ Menu" pill (opens a full-screen
  menu); a grey pill with two short focus labels.
- **Top-right:** grey status pill ("Available for work", with a pulsing dot) and the theme toggle.
- **Centre:** the neuron brain (3D) with the headline over it, centred.
- **Bottom-left:** a small all-caps label, then a 2–3 line statement.
- **Bottom-centre:** a thin vertical line; a small dot slides down it on a loop (scroll hint).
- **Bottom-right:** three outlined pills for his core areas.
- **Mobile:** the frame goes almost edge to edge; top row collapses to mark + Menu + toggle; the
  brain sits behind the headline; bottom pills wrap under the statement.

All labels are placeholders until the resume is in.

## 3. The rotating headline

- Two lines, centred. Like the reference, part of each phrase is **muted grey** and part is **full ink**.
- It cycles every **3.5 s**: `Saksham Bhambri` → `AI Engineer` → `Ships products` → `Builds with LLMs` → back.
- Transition: the outgoing words slide up and blur out letter by letter, the new ones rise in
  from below a mask (about 0.7 s, staggered by character). The width changes smoothly so the layout never jumps.
- Accessible: screen readers get one fixed sentence ("Saksham Bhambri, AI engineer who ships products");
  the cycling copy is `aria-hidden`. Stops cycling with reduced motion.

## 4. Load sequence: gravity drop, then fly home

- On open, every hero element (`[data-drop]`: logo, menu, pills, toggle, headline, statement, tags) falls into
  the frame with real gravity (matter-js) and lands in a tumbled pile on the frame floor.
- A hint appears ("Move your cursor" / "Tap to assemble"). The first pointer move, tap, scroll or key press
  sends each piece flying back to its place along an arc (spring), nearest to the cursor first, and each one
  releases a burst of neurons from the cursor trail.
- The rotating headline starts only after assembly. Reduced motion, no JS, or opening the page already
  scrolled: no drop, everything is simply in place.

## 5. DNA helix, plain background and melting headline

Changed after review (Dec 2026): no wash, grid or grain. The page is a **plain base**: pure white
(#FFFFFF) in light mode, near-black (#080808) in dark mode. The glass prism was replaced by a DNA helix.

- **DNA helix** (`components/background/HelixScene.tsx`, one fixed transparent canvas behind the whole
  site): two polished silver backbones with two-tone base-pair rungs, reflecting a softbox "studio" (paler
  in light mode, darker in dark mode).
- **Scroll turns it:** the spin angle follows the scroll position with a little inertia, so scrolling down
  turns it one way and scrolling up turns it back the other way.
- **Through the site:** diagonal across the centre of the hero; below the hero it drifts to the right side
  and stands more upright, so it accompanies every section. It leans slightly toward the cursor.
- **Intro:** it "zips" itself together from the top down when the hero assembles.
- **Cursor:** unchanged, the neuron-releasing trail.
- The headline changes by **melting**: the old letters stretch, sag and blur downward while an SVG "goo"
  filter fuses them like wax; then the next phrase condenses out of a blur.

## 6. Theme toggle (from the video reference)

- **Track:** a pill (about 64×34) pressed into the surface, with a soft inner shadow.
- **Knob:** a rounded square raised above it, with a slight sheen.
- **Icon:** a dot-matrix (pixel) sun in light mode and a dot-matrix moon with a small star in dark mode.
- **Switching:** the icon's pixels break apart into particles while the knob slides, then gather
  into the new icon. A glowing edge lights the knob: warm amber `#F5B544` in light mode,
  cool periwinkle `#8E9BFF` in dark mode.
- The page theme spreads out in a circle starting from the toggle (View Transitions API, with a simple crossfade where that isn't supported).
- The pixel particles echo the neurons scattering, so the two ideas feel connected.
- A real `<button role="switch">` with `aria-checked`, a visible focus ring, and keyboard support (Space/Enter).
- Default theme follows the device setting; his choice is remembered; no flash of the wrong theme on load.

## 7. Design system

### Colour (as provided)
| Token | Light | Dark |
|---|---|---|
| `--bg` | #FFFFFF | #080808 |
| `--surface` (secondary) | #F2F2F0 | #171717 |
| `--ink` (main text) | #111111 | #FFFFFF |
| `--muted` | #777777 | #999999 |
| `--line` (borders) | #E5E5E5 | #292929 |
| `--glow` (toggle only) | #F5B544 | #8E9BFF |

No other accent colours. Contrast: ink on bg is AAA; muted (#777 on #FFF = 4.5:1) is used only for secondary text 14px and up.

### Type
- **Geist Sans** for everything: headlines at weight 500 with tight letter-spacing (−0.045em), like the reference.
- **Geist Mono** for the small all-caps labels, tags and numbers (11–12px, +0.08em letter-spacing).
- Sizes scale with screen width: display `clamp(44px, 7.2vw, 112px)`, h2 `clamp(32px, 4.5vw, 64px)`,
  body 16/17px, small 13px, label 11px.

### Shape and space
- Radii: frame 20, cards 16, pills 999.
- 8px spacing grid. Side margin is about 5vw on desktop and 20px on mobile.
- Pills come in three styles: filled ink ("Menu"), surface grey (labels), outlined (tags).

### Motion
- Main easing `cubic-bezier(0.22, 1, 0.36, 1)`. Durations: 200 ms (hover), 450 ms (UI), 700–900 ms (reveals).
- Springs are kept for small pops (pills, toggle).
- Every animation respects `prefers-reduced-motion`.

### Cursor
- A small dot with a lagging ring. Over links it grows; over project cards it becomes a "View" pill.
- Desktop and mouse/trackpad only.

## 8. Other sections (built Dec 2026, `components/sections/`, copy in `content/sections.ts`)

All copy comes from the resume; nothing is invented. Each section opens with a mono "(0n) Label" on a
hairline and a two-tone title. Content reveals (fade, lift, un-blur) as it scrolls in.

1. **About:** a statement that turns from grey to ink word by word as you scroll; a short detail line; an
   education card; three stats that count up (3 AI products built, 2 industry roles, 150+ DSA problems).
   No photo (none provided).
2. **Work** (`components/sections/work/`): a dark folder (after the client's reference), pinned in the
   centre while you scroll through the section. Scrolling opens it: the front flap folds down toward you,
   the project cards rise out, fan, and settle in a row (a fanned hand of cards on phones) while the folder
   steps back. Cards are paper-coloured (cream, pale blue, pale green): number, badge, title, kind in
   handwriting, stack, "Open". Clicking a card opens it in a dialog: what was built, a hand-drawn "how it
   works" sketch, the stack and a margin note. Clicking the folder scrolls to the open state.
   Case-study pages (`/work/[slug]`) are deferred until there are screenshots and links to show.
3. **Experience:** a timeline whose ink line draws in as you scroll (dates mono on the left on desktop);
   then three highlight cards (Smart India Hackathon 2025, MLSAC, LeetCode).
4. **Stack:** two big marquees going opposite ways (pause on hover), then all skills in seven groups of
   pills that fill with ink on hover.
5. **Contact:** huge two-tone "Let's build / something."; email pill (mailto) and a copy-email pill;
   GitHub / LinkedIn pills appear once their URLs are added to `content/profile.ts`; footer with the year,
   live New Delhi time and back to top. Resume download is pending (see open questions).

## 8b. Menu and polish (step 5)

- **Menu** (`components/chrome/MenuOverlay.tsx`): "+ Menu" opens a full-screen ink panel that grows out of
  the button as a circle. Huge numbered links (About, Work, Experience, Stack, Contact) rise in one by one;
  hovering one dims the others and slides it with an arrow. Right side: email, "Based in New Delhi" with
  live IST time, and the status. Close pill, Esc, or a link closes it (a link then scrolls smoothly to its
  section). While open: focus is trapped inside, the page behind is inert and doesn't scroll, focus
  returns to the Menu button afterwards, and the neuron cursor is inverted so it shows on the dark panel.
- **Menu bar on every section** (`components/chrome/SiteHeader.tsx`): once the hero scrolls away, a
  floating, frosted pill bar slides down and stays: logo + name, the current section ("(03) Experience"),
  "+ Menu" and the theme toggle. It hides again back on the hero, which has its own top row.
- **Back to top** (`components/chrome/BackToTop.tsx`): a round ink button, bottom right, after the hero;
  a ring around it fills as you scroll down the page.
- **Polish:** "Skip to content" link for keyboard users; smooth in-page scrolling (off with reduced
  motion); site icon from the logo mark (`app/icon.svg`); share metadata (Open Graph / Twitter card);
  unused libraries removed (GSAP, React Three Fiber); root-element flags use data attributes
  (`data-cursor`, `data-drop-pending`, `data-modal`, `data-menu`), since React owns `<html className>`.

## 9. Component architecture

```
app/
  layout.tsx              fonts, theme script (no flash), <Cursor/>, <NeuronField/> fixed behind everything
  page.tsx                Hero · About · Work · Experience · Stack · Contact
  work/[slug]/page.tsx    project case studies
  globals.css             tokens (CSS variables) + Tailwind
components/
  chrome/   Header, MenuOverlay, ThemeToggle (+ PixelIcon), Cursor, Frame
  hero/     Hero, RotatingHeadline, BottomBar, ScrollLine, LoadSequence
  three/    NeuronField (Canvas), Brain (points + synapses), brainGeometry.ts, shaders/
  sections/ About, Work, ProjectRow, Experience, Timeline, Stack, Marquee, Contact
  ui/       Pill, Label, Reveal, SplitText, Counter
content/
  profile.ts, projects.ts, experience.ts, skills.ts   ← all text in one place, typed
lib/
  motion.ts (shared easings), useReducedMotion, useScrollProgress, theme.ts
public/
  resume.pdf, images/
```

- The 3D canvas loads after the first paint (dynamic import, client-side only), so the text appears first.
- All content lives in `content/`, so updating projects never means touching components.
- The current HTML prototype moves to `_prototype/` while the Next.js app is set up, and gets deleted once the rebuild covers it.

## 10. Build order (each step shown for approval)

1. Project setup, design tokens, fonts, theme toggle
2. Hero: frame, top row, bottom row, rotating headline, load sequence
3. Neuron brain + scatter on scroll
4. About → Work (+ case study page) → Experience → Stack → Contact
5. Cursor, menu overlay, final polish
6. Tests: responsive (360 → 1920), Lighthouse (target 90+ performance, 100 accessibility), keyboard and screen reader, reduced motion

## 11. Test results (step 6, Dec 2026, production build)

| Check | Result |
| --- | --- |
| Responsive 320 → 1920 | No horizontal overflow at any width. The phone fan of project cards stays on screen (8–312px at 323 wide) |
| axe-core (light and dark: page, open menu, open project dialog) | 0 violations |
| Lighthouse desktop | Performance 99 · Accessibility 100 · Best Practices 100 · SEO 100 (LCP 0.9 s, TBT 0 ms, CLS 0) |
| Lighthouse mobile (simulated slow 4G, 4× CPU) | Performance 91 · Accessibility 100 · Best Practices 100 · SEO 100 (LCP 3.2 s, TBT ~150 ms, CLS 0). Observed (unthrottled) LCP is at first paint, ~0.17 s |
| Keyboard | Skip link first. Visible focus everywhere. The menu traps Tab, Esc closes it and focus goes back to Menu. Menu links move focus and update the hash. Enter on the folder opens it and focuses the first card. The project dialog traps focus, Esc closes it, focus goes back to the card |
| Reduced motion | No drop, hero in place, static helix, no smooth scroll, marquee off. Only scroll-linked motion remains |
| Phones (< 768px) | No drop: the hero is in place straight from the HTML. The headline intro still plays, and the helix zips in once the page is idle |

Fixes made while testing:
- Contrast: light `--muted` changed from #777 to #737373. The scroll-reveal grey floor changed from 0.18 to 0.46 opacity, so it keeps 3:1 on large text.
- Markup: the About stats `<dl>` now has `dt`/`dd` directly in each group. The project cards and the folder flap no longer override their visible text with `aria-label`.
- Phone fan: tightened to `c * vw * 0.16`, with cards at `vw * 0.54`.
- LCP: the hero drop hides each piece until its centre is on screen. Before this, every piece was first painted above the viewport, so Chrome reported no LCP at all and performance scored 0.
- Drop physics:
  - Bodies spawn stacked without overlap, biggest first, and are thrown in at `THROW` speed.
  - The physics loop stops once the pile is at rest. Matter's own sleeping froze bodies in mid-air, so it isn't used.
- Helix: three.js is lazy-loaded (`LazyHelix`). It mounts when the hero starts assembling, or when the browser is idle after load. `startAssemble()` records the assemble, so a late mount still reveals.

- Phones skip the drop (decided Dec 2026, to get mobile performance to 90+). `NO_DROP_QUERY` in `lib/assemble.ts` is checked by both the head script and `DropController`.
- The first headline intro (the letters condensing and the tagline fading in) is now a CSS animation (`.hero-condense`, `.hero-fade` in globals.css). It plays from the server HTML, so first paint doesn't wait for JavaScript. Later phrase changes still use motion.
- `matter-js` is imported dynamically, only when the drop runs.
- The helix always mounts after load and idle, or on assemble.
- Caveat isn't preloaded.
