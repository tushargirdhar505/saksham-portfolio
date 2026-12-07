/**
 * Dot-matrix sun / moon drawn on a small canvas inside the theme toggle knob.
 * When the icon changes, its dots break apart, swirl, flash in the glow colour
 * and gather into the new icon (DESIGN.md §6). Idle = no animation loop.
 */

export type IconName = "sun" | "moon";
type Pt = { x: number; y: number };

const GRID = 11;

// Hand-drawn 11×11 crescent with a small star in its bite.
const MOON = [
  "...........",
  "........#..",
  "...###.###.",
  "..##....#..",
  ".##........",
  ".##........",
  ".###.......",
  ".####....#.",
  "..#######..",
  "...#####...",
  "...........",
];

function cells(name: IconName): Pt[] {
  const out: Pt[] = [];
  if (name === "moon") {
    MOON.forEach((row, y) => [...row].forEach((c, x) => c === "#" && out.push({ x, y })));
    return out;
  }
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const r = Math.hypot(x - 5, y - 5);
      const disk = r <= 2.4;
      const cardinalRay = (x === 5 || y === 5) && (r === 4 || r === 5);
      const diagonalRay = Math.abs(x - 5) === 3 && Math.abs(y - 5) === 3;
      if (disk || cardinalRay || diagonalRay) out.push({ x, y });
    }
  }
  return out;
}

type Particle = {
  a: Pt | null; // start (null = appears)
  b: Pt | null; // end (null = disappears)
  from: Pt;
  ctrl: Pt;
  to: Pt;
  delay: number;
  dur: number;
};

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export class PixelIcon {
  private ctx: CanvasRenderingContext2D;
  private size = 0;
  private cell = 0;
  private offset = 0;
  private raf = 0;
  private start = 0;
  private particles: Particle[] = [];
  private live: Pt[] = [];
  current: IconName | null = null;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    this.measure();
  }

  private measure() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    this.size = this.canvas.clientWidth;
    this.canvas.width = Math.round(this.size * dpr);
    this.canvas.height = Math.round(this.size * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const iconPx = this.size * 0.64;
    this.cell = iconPx / GRID;
    this.offset = (this.size - iconPx) / 2;
  }

  private toPx = (p: Pt): Pt => ({
    x: this.offset + (p.x + 0.5) * this.cell,
    y: this.offset + (p.y + 0.5) * this.cell,
  });

  private colors() {
    const cs = getComputedStyle(this.canvas);
    return {
      ink: cs.getPropertyValue("--tt-dot").trim() || "#222",
      glow: cs.getPropertyValue("--glow").trim() || "#f5b544",
    };
  }

  show(name: IconName, animate: boolean) {
    if (name === this.current && !this.raf) return;
    const target = cells(name).map(this.toPx);

    if (!this.current || !animate) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.current = name;
      this.live = target;
      this.drawStatic();
      return;
    }

    const from = this.live.slice();
    const to = target.slice().sort(() => Math.random() - 0.5);
    const n = Math.max(from.length, to.length);
    const c = this.size / 2;
    const spread = this.size * 0.42;

    this.particles = [];
    for (let i = 0; i < n; i++) {
      const a = from[i] ?? null;
      const b = to[i] ?? null;
      const scatter = () => {
        const ang = rand(0, Math.PI * 2);
        const r = rand(spread * 0.6, spread);
        return { x: c + Math.cos(ang) * r, y: c + Math.sin(ang) * r };
      };
      const start = a ?? scatter();
      const end = b ?? scatter();
      const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
      const ang = rand(0, Math.PI * 2);
      const swing = rand(spread * 0.4, spread * 0.9);
      this.particles.push({
        a,
        b,
        from: start,
        to: end,
        ctrl: { x: mid.x + Math.cos(ang) * swing, y: mid.y + Math.sin(ang) * swing },
        delay: rand(0, 0.22),
        dur: rand(0.5, 0.66),
      });
    }

    this.current = name;
    cancelAnimationFrame(this.raf);
    this.start = performance.now();
    const tick = (now: number) => {
      const t = (now - this.start) / 1000;
      if (this.frame(t)) this.raf = requestAnimationFrame(tick);
      else {
        this.raf = 0;
        this.live = target;
        this.drawStatic();
      }
    };
    this.raf = requestAnimationFrame(tick);
  }

  /** Draws one frame; returns false when every particle has landed. */
  private frame(t: number) {
    const { ctx } = this;
    const { ink, glow } = this.colors();
    const r = this.cell * 0.36;
    let running = false;
    const live: Pt[] = [];

    ctx.clearRect(0, 0, this.size, this.size);
    for (const p of this.particles) {
      const raw = Math.min(Math.max((t - p.delay) / p.dur, 0), 1);
      if (raw < 1) running = true;
      const e = easeInOut(raw);
      const u = 1 - e;
      const x = u * u * p.from.x + 2 * u * e * p.ctrl.x + e * e * p.to.x;
      const y = u * u * p.from.y + 2 * u * e * p.ctrl.y + e * e * p.to.y;

      let alpha = 1;
      if (!p.a) alpha = e;
      if (!p.b) alpha = 1 - e;
      if (alpha <= 0.01) continue;
      if (p.b || raw < 1) live.push({ x, y });

      const spark = Math.sin(Math.PI * raw); // 0 → 1 → 0 mid-flight
      const size = r * (1 + 0.5 * spark);

      ctx.globalAlpha = alpha * (1 - 0.7 * spark);
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();

      if (spark > 0.05) {
        ctx.globalAlpha = alpha * spark;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    this.live = live;
    return running;
  }

  drawStatic() {
    const { ctx } = this;
    const { ink } = this.colors();
    const r = this.cell * 0.36;
    ctx.clearRect(0, 0, this.size, this.size);
    ctx.fillStyle = ink;
    for (const p of this.live) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  destroy() {
    cancelAnimationFrame(this.raf);
  }
}
