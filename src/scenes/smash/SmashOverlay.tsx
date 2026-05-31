import type { CSSProperties } from "react";
import { CPU_STOCKS, PLAYER_STOCKS } from "./constants";
import { WiiRemoteSvg } from "./WiiRemoteSvg";
import styles from "./Smash.module.css";

type SmashOverlayProps = {
  introDone: boolean;
  showPlayfield: boolean;
  reducedMotionBlink: boolean;
  displayPlayerPercent: number;
  displayCpuPercent: number;
  displayPlayerStocks: number;
  displayCpuStocks: number;
  showKo: boolean;
  koFadeMs: number;
};

function StockIcons({ count, remaining }: { count: number; remaining: number }) {
  return (
    <div className={styles.stocks}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={`${styles.stock}${i >= remaining ? ` ${styles.stockDead}` : ""}`}
        />
      ))}
    </div>
  );
}

export function SmashOverlay({
  introDone,
  showPlayfield,
  reducedMotionBlink,
  displayPlayerPercent,
  displayCpuPercent,
  displayPlayerStocks,
  displayCpuStocks,
  showKo,
  koFadeMs,
}: SmashOverlayProps) {

  return (
    <div
      className={styles.overlay}
      style={{ "--ko-fade-ms": `${koFadeMs}ms` } as CSSProperties}
    >
      <div
        className={`${styles.intro}${introDone ? ` ${styles.introHidden}` : ""}`}
      >
        <WiiRemoteSvg blink={reducedMotionBlink} />
        <p className={styles.introText}>I always had to be Player 1.</p>
      </div>

      {showPlayfield ? (
        <div className={styles.hud}>
          <div className={styles.hudSide}>
            <span className={styles.hudLabel}>P1</span>
            <span className={styles.percent}>{displayPlayerPercent}%</span>
            <StockIcons count={PLAYER_STOCKS} remaining={displayPlayerStocks} />
          </div>
          <div className={`${styles.hudSide} ${styles.hudSideRight}`}>
            <span className={styles.hudLabel}>CPU</span>
            <span className={styles.percent}>{displayCpuPercent}%</span>
            <StockIcons count={CPU_STOCKS} remaining={displayCpuStocks} />
          </div>
        </div>
      ) : null}

      {showKo ? (
        <div className={`${styles.koWrap} ${styles.koWrapVisible}`}>
          <span
            className={`${styles.ko}${koFadeMs > 0 ? ` ${styles.koFadeIn}` : ""}`}
          >
            KO
          </span>
        </div>
      ) : null}
    </div>
  );
}
