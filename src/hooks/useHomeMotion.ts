import { useEffect, useSyncExternalStore } from "react";

const KEY = "novexarc-motion";

/**
 * One shared motion setting for the whole site. The header button, the hero,
 * the ribbons and the Earth all read the same value, so there is a single
 * pause/play control instead of one per section.
 */
type Choice = boolean | null; // null = follow the operating-system preference.
const listeners = new Set<() => void>();

// Only a saved PAUSE overrides a fresh visit. Reduced motion always wins on load.
let userChoice: Choice = (() => {
  try { return sessionStorage.getItem(KEY) === "paused" ? false : null; } catch { return null; }
})();

const reducedQuery = typeof window !== "undefined" && "matchMedia" in window
  ? window.matchMedia("(prefers-reduced-motion: reduce)")
  : null;

const emit = () => listeners.forEach((listener) => listener());
// A change to the system preference clears the manual choice, as before.
reducedQuery?.addEventListener("change", () => { userChoice = null; emit(); });

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
// Set by the content manager's preview (src/lib/preview.ts), which shows the page still. Not saved anywhere.
let forced: Choice = null;
export function forceMotion(value: boolean) { forced = value; emit(); }
const getMotionEnabled = () => forced ?? userChoice ?? !(reducedQuery?.matches ?? false);

export function toggleMotion() {
  const next = !getMotionEnabled();
  userChoice = next;
  try { sessionStorage.setItem(KEY, next ? "playing" : "paused"); } catch { /* Storage can be disabled. */ }
  emit();
}

export function useHomeMotion() {
  const motionEnabled = useSyncExternalStore(subscribe, getMotionEnabled, () => true);
  useEffect(() => {
    // Plain CSS (header, footer, hover effects) reads this attribute.
    document.documentElement.dataset.novexMotion = motionEnabled ? "playing" : "paused";
  }, [motionEnabled]);
  return { motionEnabled, toggleMotion };
}
