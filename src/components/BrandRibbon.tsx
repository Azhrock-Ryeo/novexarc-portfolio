import { useEffect, useRef, useState } from "react";
import styles from "./BrandRibbon.module.css";

type BrandRibbonProps = {
  id?: string;
  motionEnabled: boolean;
};

// The pause/play control now lives once in the site header.
export function BrandRibbon({ id, motionEnabled }: BrandRibbonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let visible = false;
    const sync = () => setActive(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? false; sync(); });
    observer.observe(node);
    document.addEventListener("visibilitychange", sync);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, []);
  return (
    <div ref={ref} id={id} className={styles.ribbon} data-motion={motionEnabled && active ? "playing" : "paused"}>
      <div className={styles.track} aria-hidden="true">
        {[0, 1].map((copy) => (
          <img
            key={copy}
            src={`${import.meta.env.BASE_URL}images/home/novexarc-ribbon.png`}
            alt=""
            width={1448}
            height={59}
            loading="lazy"
            decoding="async"
            draggable={false}
            className={styles.tile}
          />
        ))}
      </div>
    </div>
  );
}
