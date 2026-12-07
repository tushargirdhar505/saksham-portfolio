# Saksham Portfolio — Draft Plan

Status: waiting for the resume and design reference before building anything.

## Tech (decided 2026-12-06: rebuild in Next.js)
- Next.js (App Router) + React + TypeScript
- Tailwind CSS, Motion for React, GSAP (ScrollTrigger), React Three Fiber for the word-brain, Lucide icons
- Hosting: Vercel (to confirm)
- The current plain HTML/CSS/JS files (`index.html`, `css/`, `js/`) are a reference prototype only; the word-brain concept and black/white editorial look are starting points for the design direction, not fixed decisions

## Applies to every page
- **Light / dark mode**: toggle in the navbar, remembers your choice, follows the system setting the first time. The switch itself animates (sun ↔ moon morph, with a circular "ink spread" reveal across the page when the theme changes).
- **Custom animated cursor**: a small dot plus a trailing ring that follows with a slight lag. It grows and changes over links/buttons, shows text like "View" over project cards, and is hidden on touch devices.
- **Scroll animations**: sections fade/slide in as you reach them.
- **Responsive**: works on phone, tablet and laptop.

## Pages (built one at a time, each approved before the next)

1. **Intro (Hero)**: name with a letter-by-letter reveal, a typing effect cycling roles ("B.Tech student", "Developer", ...), short tagline, "View my work" and "Download resume" buttons, an animated background (particles or a soft gradient blob that reacts to the cursor).
2. **About**: photo with a hover tilt effect, short bio, college / branch / year, a few quick stats (projects, CGPA, hackathons) that count up when they come into view.
3. **Work (Projects)**: project cards with image, title, tech tags, GitHub and live links. Hover lifts the card and the cursor shows "View". Optional filter by category.
4. **Experience**: vertical timeline of internships, clubs, hackathons and positions of responsibility, drawn as you scroll.
5. **Tech Stack**: skills grouped (Languages, Frontend, Backend, Tools) as icon chips or an orbiting / marquee animation.
6. **Contact**: email, LinkedIn, GitHub, a contact form (can be wired to a free service like Formspree later), and a footer.

## What I need from you
- Saksham's resume (PDF, or paste the text)
- The design reference (screenshots or website links)
- Photo for the About page (optional)
