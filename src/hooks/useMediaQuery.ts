import { useSyncExternalStore } from "react";

/** True while the CSS media query matches, e.g. useMediaQuery("(min-width: 768px)"). */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (listener) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", listener);
      return () => list.removeEventListener("change", listener);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
