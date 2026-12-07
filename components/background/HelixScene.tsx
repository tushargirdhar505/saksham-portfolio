"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { HERO_ASSEMBLE, hasStartedAssembling, isAssembled, subscribeAssembled } from "@/lib/assemble";
import { prefersReducedMotion } from "@/lib/motion";
import { readTheme, subscribeTheme } from "@/lib/theme";

/**
 * The DNA helix that runs through the whole site (DESIGN.md §5). One fixed,
 * transparent canvas behind everything, over the plain page colour.
 * - Two polished backbones with base-pair rungs, on a diagonal.
 * - Scrolling turns it: down spins it one way, up spins it back the other way
 *   (the angle follows the scroll position, with a little inertia).
 * - It sits in the centre of the hero, then steps back to the right edge
 *   (smaller and fainter) for the sections below, so text stays readable.
 * - Intro: it "zips" itself together, top to bottom, when the hero assembles.
 */

const LENGTH = 17; // along its axis, longer than the screen diagonal
const RADIUS = 0.95;
const PITCH = 3.6; // one full turn
const GROOVE = Math.PI * 0.78; // offset between the strands (major/minor groove)
const RUNG_STEP = 0.36;
const SPIN_PER_PX = 0.0032; // radians of turn per pixel scrolled

const pointAt = (y: number, phase: number, out = new THREE.Vector3()) => {
  const a = (y / PITCH) * Math.PI * 2 + phase;
  return out.set(Math.cos(a) * RADIUS, y, Math.sin(a) * RADIUS);
};

class Strand extends THREE.Curve<THREE.Vector3> {
  constructor(private phase: number) {
    super();
  }
  getPoint(t: number, out = new THREE.Vector3()) {
    return pointAt((t - 0.5) * LENGTH, this.phase, out);
  }
}

/** a softbox "photo studio" for the metal to reflect: crisp streaks, darker room */
function studio(room: string) {
  const env = new THREE.Scene();
  env.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(20, 32, 16),
      new THREE.MeshBasicMaterial({ color: room, side: THREE.BackSide }),
    ),
  );
  const strip = (w: number, h: number, power: number, pos: [number, number, number]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(1, 1, 1).multiplyScalar(power),
        side: THREE.DoubleSide,
      }),
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  strip(16, 2.2, 6, [0, 12, 4]);
  strip(1.6, 14, 5, [-11, 0, 6]);
  strip(1.2, 14, 3.5, [11, 1, 3]);
  strip(10, 1, 2.5, [0, -9, 8]);
  strip(3, 3, 4, [4, 5, 14]);
  return env;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function HelixScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return; // no WebGL: the plain page stays
    }
    const reduce = prefersReducedMotion();
    const small = innerWidth < 768;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.NeutralToneMapping;

    const scene = new THREE.Scene();
    // light page: a pale studio so the metal reads as soft silver; dark page: a darker one
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envs = {
      light: pmrem.fromScene(studio("#9ea3ab"), 0.02).texture,
      dark: pmrem.fromScene(studio("#3a3e45"), 0.02).texture,
    };

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80);
    camera.position.set(0, 0, 13);

    /* ---------- materials ---------- */
    const backboneMat = new THREE.MeshPhysicalMaterial({
      color: "#dfe2e7",
      metalness: 1,
      roughness: 0.18,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    const baseA = new THREE.MeshPhysicalMaterial({ color: "#a9aeb6", metalness: 0.85, roughness: 0.3, clearcoat: 0.6 });
    const baseB = new THREE.MeshPhysicalMaterial({ color: "#6d727b", metalness: 0.85, roughness: 0.3, clearcoat: 0.6 });

    /* ---------- geometry ---------- */
    const tilt = new THREE.Group(); // diagonal lean + position on the page
    const helix = new THREE.Group(); // spins around its own axis
    tilt.add(helix);
    scene.add(tilt);

    const tubeSegs = small ? 500 : 900;
    const tubes = [0, GROOVE].map((phase) => {
      const geo = new THREE.TubeGeometry(new Strand(phase), tubeSegs, 0.075, 14, false);
      const mesh = new THREE.Mesh(geo, backboneMat);
      helix.add(mesh);
      return mesh;
    });
    const tubeIndexCount = tubes[0].geometry.index!.count;

    type Rung = { y: number; halves: [THREE.Matrix4, THREE.Matrix4] };
    const rungs: Rung[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    const A = new THREE.Vector3();
    const B = new THREE.Vector3();
    for (let y = -LENGTH / 2 + 0.25; y < LENGTH / 2 - 0.25; y += RUNG_STEP) {
      pointAt(y, 0, A);
      pointAt(y, GROOVE, B);
      const mid = A.clone().lerp(B, 0.5);
      const half = (from: THREE.Vector3, to: THREE.Vector3) => {
        const dir = to.clone().sub(from);
        const len = dir.length();
        return new THREE.Matrix4().compose(
          from.clone().lerp(to, 0.5),
          new THREE.Quaternion().setFromUnitVectors(up, dir.normalize()),
          new THREE.Vector3(1, len, 1),
        );
      };
      rungs.push({ y, halves: [half(A, mid), half(mid, B)] });
    }
    const rungGeo = new THREE.CylinderGeometry(0.034, 0.034, 1, 10, 1);
    const rungMeshes = [baseA, baseB].map((mat) => {
      const m = new THREE.InstancedMesh(rungGeo, mat, rungs.length);
      helix.add(m);
      return m;
    });
    const tmp = new THREE.Matrix4();
    const zero = new THREE.Matrix4().makeScale(0, 0, 0);

    /* ---------- intro: zip together from the top ---------- */
    let reveal = reduce ? 1 : 0;
    let revealStart = -1;
    const beginReveal = () => {
      if (revealStart < 0 && reveal < 1) revealStart = performance.now();
    };
    if (isAssembled() || hasStartedAssembling()) beginReveal();
    const unsubAssembled = subscribeAssembled(() => isAssembled() && beginReveal());

    let shownReveal = -1;
    const applyReveal = (r: number) => {
      if (r === shownReveal) return;
      shownReveal = r;
      // tubes are built bottom (t=0) to top; grow them from the top down
      const n = Math.floor((tubeIndexCount * r) / 3) * 3;
      for (const t of tubes) t.geometry.setDrawRange(tubeIndexCount - n, n);
      const yCut = LENGTH / 2 - r * LENGTH;
      rungs.forEach((rung, i) => {
        // each rung "snaps" in shortly after its strands pass it
        const k = smooth(yCut, yCut + 0.9, rung.y);
        rung.halves.forEach((m, h) => {
          if (k <= 0) rungMeshes[h].setMatrixAt(i, zero);
          else rungMeshes[h].setMatrixAt(i, tmp.copy(m).scale(new THREE.Vector3(k, 1, k)));
        });
      });
      rungMeshes.forEach((m) => (m.instanceMatrix.needsUpdate = true));
    };

    /* ---------- theme ---------- */
    const setTheme = () => {
      const dark = readTheme() === "dark";
      scene.environment = envs[dark ? "dark" : "light"];
      backboneMat.color.set(dark ? "#e6e9ee" : "#cfd3da");
      baseA.color.set(dark ? "#8e949e" : "#a9aeb6");
      baseB.color.set(dark ? "#555a63" : "#6d727b");
      renderer.toneMappingExposure = dark ? 1.05 : 1;
    };

    /* ---------- size ---------- */
    let visW = 1;
    let visH = 1;
    const resize = () => {
      renderer.setSize(innerWidth, innerHeight, false);
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      visW = visH * camera.aspect;
      helix.scale.setScalar(innerWidth < 768 ? 0.8 : 1);
    };

    /* ---------- input ---------- */
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX / innerWidth - 0.5;
      mouse.y = e.clientY / innerHeight - 0.5;
    };

    /* ---------- frame ---------- */
    let raf = 0;
    let last = performance.now();
    let spin = scrollY * SPIN_PER_PX;
    let side = 0;

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (revealStart >= 0 && reveal < 1) {
        const t = Math.min(1, (now - revealStart) / 1700);
        reveal = 1 - (1 - t) ** 3;
      }
      applyReveal(reveal);

      // scroll turns it: the angle follows the scroll position, with inertia
      const k = reduce ? 1 : 1 - Math.pow(0.004, dt);
      spin += (scrollY * SPIN_PER_PX - spin) * k;
      helix.rotation.y = spin;

      // hero: centre, diagonal. below: drift to the right side, more upright
      const below = smooth(0, 1, scrollY / innerHeight);
      side += (below - side) * (reduce ? 1 : 1 - Math.pow(0.02, dt));
      const narrow = innerWidth < 768;
      mouse.sx += (mouse.x - mouse.sx) * (1 - Math.pow(0.05, dt));
      mouse.sy += (mouse.y - mouse.sy) * (1 - Math.pow(0.05, dt));
      // below the hero it steps back to the right edge, smaller and fainter, so text stays readable
      tilt.position.set(side * visW * (narrow ? 0.5 : 0.4), 0, side * -4);
      canvas.style.opacity = String(1 - side * (narrow ? 0.75 : 0.6));
      tilt.rotation.set(
        mouse.sy * 0.15,
        mouse.sx * 0.25,
        THREE.MathUtils.lerp(narrow ? -0.35 : -0.62, -0.18, side),
      );
      if (!reduce) tilt.position.y = Math.sin(now / 1800) * 0.08;

      renderer.render(scene, camera);
    };
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    setTheme();
    resize();
    draw(performance.now());
    raf = requestAnimationFrame(loop);

    const onAssemble = () => beginReveal();
    addEventListener(HERO_ASSEMBLE, onAssemble);
    addEventListener("resize", resize);
    addEventListener("pointermove", onMove, { passive: true });
    const unsubTheme = subscribeTheme(setTheme);
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener(HERO_ASSEMBLE, onAssemble);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      unsubTheme();
      unsubAssembled();
      tubes.forEach((t) => t.geometry.dispose());
      rungGeo.dispose();
      rungMeshes.forEach((m) => m.dispose());
      [backboneMat, baseA, baseB].forEach((m) => m.dispose());
      envs.light.dispose();
      envs.dark.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 size-full"
    />
  );
}
