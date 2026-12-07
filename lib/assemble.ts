/**
 * Whether the hero has assembled (its elements dropped in with gravity and
 * flew back into place). Components that should wait, like the rotating
 * headline, subscribe with useSyncExternalStore.
 */

let assembled = false;
const listeners = new Set<() => void>();

export const isAssembled = () => assembled;
export const isAssembledServer = () => false;

export function setAssembled(value: boolean) {
  if (assembled === value) return;
  assembled = value;
  listeners.forEach((l) => l());
}

export function subscribeAssembled(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** Ask the cursor to release a small burst of neurons at a point (viewport px). */
export function neuronBurst(x: number, y: number, count = 8) {
  dispatchEvent(new CustomEvent("neuron-burst", { detail: { x, y, count } }));
}

/** Fired on window when the hero starts flying back into place. */
export const HERO_ASSEMBLE = "hero-assemble";

let assembling = false;
/** Whether the hero has started flying back (for listeners that mount late). */
export const hasStartedAssembling = () => assembling;
/** Start the assemble: fires HERO_ASSEMBLE and remembers that it did. */
export function startAssemble() {
  assembling = true;
  dispatchEvent(new Event(HERO_ASSEMBLE));
}

/**
 * Set on <html> as data-drop-pending before first paint while the drop is pending
 * (hides [data-drop]). A data attribute, not a class: React owns <html className>.
 */
export const DROP_PENDING = "dropPending";

/** Phones skip the drop: the hero shows in place straight from the HTML (fast first paint). */
export const NO_DROP_QUERY = "(max-width: 767px)";

/** Runs in <head>: hide droppable elements until the physics places them. */
export const dropScript = `(function(){try{if(matchMedia("(prefers-reduced-motion: reduce)").matches||matchMedia("${NO_DROP_QUERY}").matches||scrollY>40)return;var r=document.documentElement;r.dataset.${DROP_PENDING}="";setTimeout(function(){delete r.dataset.${DROP_PENDING}},5000)}catch(e){}})()`;
