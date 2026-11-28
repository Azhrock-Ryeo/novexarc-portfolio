import { useRef } from "react";
import type { ReactNode } from "react";
import { useHomeMotion } from "../../hooks/useHomeMotion";
import { useScrollReveals } from "../../hooks/useScrollReveals";
import { usePointerLight } from "../../hooks/usePointerLight";
import { useLoading } from "../../lib/pageLoader";
import "../../pages/home/HomeMotion.css";

/**
 * Wrap a page in this to give it the site's shared motion: headings that
 * arrive letter by letter, items that rise in turn, pictures that open like a
 * shutter, and the pointer light on cards. It follows the header's pause button.
 */
export function MotionPage({ children }: { children: ReactNode }) {
  const { motionEnabled } = useHomeMotion();
  const pageRef = useRef<HTMLDivElement>(null);
  const loading = useLoading();
  useScrollReveals(pageRef, motionEnabled && !loading, motionEnabled); // Entrances start once the loading screen lifts.
  usePointerLight(pageRef);
  return (
    <div ref={pageRef} data-space-home data-motion={motionEnabled ? "playing" : "paused"}>
      {children}
    </div>
  );
}
