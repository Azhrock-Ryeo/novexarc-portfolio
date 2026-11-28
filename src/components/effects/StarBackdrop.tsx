import styles from "./StarBackdrop.module.css";

/** Decorative starfield for a section. The section needs position: relative. */
export function StarBackdrop() {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <div className={styles.haze} />
      <div className={`${styles.stars} ${styles.far}`} />
      <div className={`${styles.stars} ${styles.mid}`} />
      <div className={`${styles.stars} ${styles.near}`} />
    </div>
  );
}
