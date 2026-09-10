const STOP = "__lenis_stop";
const START = "__lenis_start";

export function stopScroll() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(STOP));
}

export function startScroll() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(START));
}

export const SCROLL_EVENTS = { STOP, START } as const;