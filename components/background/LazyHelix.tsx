"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { HERO_ASSEMBLE } from "@/lib/assemble";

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
      idle = requestIdleCallback(go, { timeout: 2500 });
    };
    if (document.readyState === "complete") whenIdle();
    else addEventListener("load", whenIdle, { once: true });
    addEventListener(HERO_ASSEMBLE, go, { once: true });
    return () => {
      cancelIdleCallback(idle);
      removeEventListener("load", whenIdle);
      removeEventListener(HERO_ASSEMBLE, go);
    };
  }, [mount]);
  return mount ? <HelixScene /> : null;
}
