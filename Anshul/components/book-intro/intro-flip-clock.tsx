"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import styles from "./intro-flip-clock.module.css";

let cachedTimeKey = "";

function formatNow() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function subscribeClock(callback: () => void) {
  cachedTimeKey = formatNow();
  const id = window.setInterval(() => {
    const next = formatNow();
    if (next !== cachedTimeKey) {
      cachedTimeKey = next;
      callback();
    }
  }, 1000);
  return () => window.clearInterval(id);
}

function getClockSnapshot() {
  if (!cachedTimeKey) cachedTimeKey = formatNow();
  return cachedTimeKey;
}

const getServerClockSnapshot = () => "";

function FlipTile({ value, label }: { value: string; label: string }) {
  const [display, setDisplay] = useState({ current: value, prev: value, flipping: false });

  if (value !== display.current) {
    setDisplay({ current: value, prev: display.current, flipping: true });
  }

  useEffect(() => {
    if (!display.flipping) return;
    const timer = window.setTimeout(() => {
      setDisplay((state) => ({ ...state, prev: state.current, flipping: false }));
    }, 520);
    return () => window.clearTimeout(timer);
  }, [display.flipping, display.current]);

  return (
    <div className={styles.tile} aria-label={`${display.current} ${label}`}>
      <div className={styles.upper} aria-hidden="true">
        <span>{display.current}</span>
      </div>

      <div className={styles.lower} aria-hidden="true">
        <span>{display.flipping ? display.prev : display.current}</span>
      </div>

      {display.flipping ? (
        <>
          <div key={`top-${display.current}`} className={styles.flapTop} aria-hidden="true">
            <span>{display.prev}</span>
          </div>
          <div key={`bot-${display.current}`} className={styles.flapBottom} aria-hidden="true">
            <span>{display.current}</span>
          </div>
        </>
      ) : null}

      <div className={styles.hinge} aria-hidden="true" />
    </div>
  );
}

export function IntroFlipClock() {
  const timeKey = useSyncExternalStore(
    subscribeClock,
    getClockSnapshot,
    getServerClockSnapshot,
  );

  if (!timeKey) return null;

  const [hours, minutes] = timeKey.split(":");

  return (
    <div
      className={styles.clock}
      role="timer"
      aria-live="off"
      aria-label={`Current time ${hours}:${minutes}`}
      title="Local time"
    >
      <FlipTile value={hours} label="hours" />
      <FlipTile value={minutes} label="minutes" />
    </div>
  );
}
