/** Shared scroll helpers for the fixed chrome (header, back-to-top). */

export const subscribeScroll = (cb: () => void) => {
  addEventListener("scroll", cb, { passive: true });
  addEventListener("resize", cb);
  return () => {
    removeEventListener("scroll", cb);
    removeEventListener("resize", cb);
  };
};

/** true once the hero (first screen) has mostly scrolled away */
export const isPastHero = () => scrollY > innerHeight * 0.85;
export const isPastHeroServer = () => false;
