import type { CSSProperties } from "react";
import styles from "./petals.module.css";

const PETALS = [
  { x: 6, size: 12, delay: -2.1, duration: 15, sway: 28 },
  { x: 14, size: 10, delay: -9.4, duration: 18, sway: -24 },
  { x: 23, size: 14, delay: -5.2, duration: 16, sway: 32 },
  { x: 32, size: 11, delay: -12.8, duration: 20, sway: -30 },
  { x: 41, size: 13, delay: -3.6, duration: 17, sway: 24 },
  { x: 52, size: 9, delay: -14.1, duration: 19, sway: -22 },
  { x: 61, size: 14, delay: -7.5, duration: 15.5, sway: 34 },
  { x: 70, size: 11, delay: -1.3, duration: 18.5, sway: -28 },
  { x: 79, size: 13, delay: -10.9, duration: 16.5, sway: 26 },
  { x: 87, size: 10, delay: -6.4, duration: 19.5, sway: -24 },
  { x: 94, size: 12, delay: -13.2, duration: 17.5, sway: 20 },
  { x: 47, size: 11, delay: -8.3, duration: 21, sway: 22 },
] as const;

/** Lightweight CSS cherry blossom petals gently falling in the background. */
export function Petals() {
  return (
    <div className={styles.layer} aria-hidden="true">
      {PETALS.map((petal, index) => (
        <span
          key={index}
          className={styles.petal}
          style={
            {
              "--petal-x": `${petal.x}%`,
              "--petal-size": `${petal.size}px`,
              "--petal-delay": `${petal.delay}s`,
              "--petal-duration": `${petal.duration}s`,
              "--petal-sway": `${petal.sway}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
