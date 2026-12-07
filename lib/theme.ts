export type Theme = "light" | "dark";

export const THEME_KEY = "theme";

/**
 * Runs in <head> before the first paint: a saved choice wins, otherwise the
 * device setting. Keep it tiny and dependency-free.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export function readTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export function hasSavedTheme(): boolean {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === "light" || t === "dark";
  } catch {
    return false;
  }
}

export function applyTheme(next: Theme, save: boolean) {
  const root = document.documentElement;
  root.setAttribute("data-theme", next);
  root.style.colorScheme = next;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute("content", next === "dark" ? "#080808" : "#ffffff"));
  if (save) {
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
  }
}

/** Subscribe to changes of <html data-theme> (for useSyncExternalStore). */
export function subscribeTheme(onChange: () => void) {
  const obs = new MutationObserver(onChange);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => obs.disconnect();
}
