import styles from "./Smash.module.css";

export function WiiRemoteSvg({ blink }: { blink: boolean }) {
  return (
    <svg
      className={styles.remote}
      viewBox="0 0 48 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect
        x="10"
        y="4"
        width="28"
        height="108"
        rx="14"
        stroke="#1A1A1A"
        strokeWidth="3"
      />
      <circle cx="24" cy="22" r="5" stroke="#1A1A1A" strokeWidth="2.5" />
      <rect
        x="16"
        y="38"
        width="16"
        height="10"
        rx="2"
        stroke="#1A1A1A"
        strokeWidth="2"
      />
      <circle
        cx="24"
        cy="100"
        r="4"
        className={`${styles.led} ${styles.ledActive} ${blink ? styles.ledBlink : ""}`}
      />
      <circle cx="14" cy="100" r="4" className={styles.led} />
      <circle cx="34" cy="100" r="4" className={styles.led} />
      <circle cx="24" cy="112" r="3" className={styles.led} />
    </svg>
  );
}
