"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { HERO_ASSEMBLE } from "@/lib/assemble";

// Safari (and so every iPhone browser) has no requestIdleCallback: fall back to a timer
const onIdle = (cb: () => void, timeout: number) =>
  typeof requestIdleCallback === "function"
    ? requestIdleCallback(cb, { timeout })
    : window.setTimeout(cb, 300);
const cancelIdle = (id: number) =>
  typeof cancelIdleCallback === "function" ? cancelIdleCallback(id) : clearTimeout(id);

const HelixScene = dynamic(() => import("./HelixScene").then((m) => m.HelixScene), { ssr: false });

/**
 * The helix (three.js) loads in its own chunk and mounts late, so it never
 * holds up the hero's first paint: once the hero starts assembling (it is
 * hidden until then anyway), or when the browser goes idle after load,
 * whichever comes first.
 */
export function LazyHelix() {
  const [mount, setMount] = useState(false);
  useEffect(() => {
    if (mount) return;
    const go = () => setMount(true);
    let idle = 0;
    const whenIdle = () => {
      idle = onIdle(go, 2500);
    };
    if (document.readyState === "complete") whenIdle();
    else addEventListener("load", whenIdle, { once: true });
    addEventListener(HERO_ASSEMBLE, go, { once: true });
    return () => {
      cancelIdle(idle);
      removeEventListener("load", whenIdle);
      removeEventListener(HERO_ASSEMBLE, go);
    };
  }, [mount]);
  return mount ? <HelixScene /> : null;
}
