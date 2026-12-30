import { useState } from "react";
import type { MobileApp } from "../../data/apps";
import { mediaBase } from "../../lib/media";
import styles from "./PhoneScreens.module.css";

// Pictures uploaded through the content manager already carry their full address.
const assetUrl = (src: string) => (/^https?:\/\//.test(src) ? src : `${mediaBase}${src.replace(/^\/+/, "")}`);

/** An app's screenshots in phone frames, side by side. With no screenshots yet, one phone shows the app's name. */
export function PhoneScreens({ app }: { app: MobileApp }) {
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const screens = app.screens.filter((screen) => !failed[screen.src]).slice(0, 3);
  return (
    <div className={styles.stage} data-count={screens.length || 1} data-wipe>
      {screens.length === 0 && <div className={`${styles.phone} ${styles.named}`} aria-hidden="true"><span>{app.title}</span></div>}
      {screens.map((screen) => (
        <div key={screen.src} className={styles.phone}>
          <img src={assetUrl(screen.src)} alt={screen.alt} width={screen.width} height={screen.height} loading="lazy" decoding="async"
            onError={() => setFailed((current) => ({ ...current, [screen.src]: true }))} />
        </div>
      ))}
    </div>
  );
}
