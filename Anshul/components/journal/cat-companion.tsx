"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { gsap } from "gsap";
import { journalConfig } from "@/config/journal";
import { useCatPreferences } from "./cat-preferences";
import styles from "./cat-companion.module.css";

type CatState = "walk" | "run" | "sit" | "sleep" | "stretch" | "play";
const rows: Record<CatState, number> = { walk: 0, run: 1, sit: 2, sleep: 3, stretch: 4, play: 5 };
const mobileSnapshot = () => matchMedia("(max-width: 600px)").matches;
const serverSnapshot = () => true;
const subscribeMobile = (notify: () => void) => {
  const query = matchMedia("(max-width: 600px)");
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

/** Right-side cat on the main page (About & chapters): curls up sleeping when idle and moves & plays as you scroll down. */
export function CatCompanion() {
  const { hidden, paused, reduced } = useCatPreferences();
  const mobile = useSyncExternalStore(subscribeMobile, mobileSnapshot, serverSnapshot);
  const [state, setState] = useState<CatState>("sleep");
  const [frame, setFrame] = useState(0);
  const cat = useRef<HTMLButtonElement>(null);
  const active = (mobile || (!hidden && !paused)) && !reduced;

  useEffect(() => {
    if (!active) return;
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    let sleepTimer: ReturnType<typeof setTimeout> | undefined;
    let animation: gsap.core.Tween | undefined;
    let previousY = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - previousY;
      previousY = currentY;
      if (Math.abs(delta) < 2) return;

      // Play/run/walk along the right edge as the user scrolls down through About & sections.
      setState(mobile ? "walk" : Math.abs(delta) > 70 ? "run" : delta > 0 ? "play" : "walk");
      clearTimeout(idleTimer);
      clearTimeout(sleepTimer);

      if (cat.current) {
        animation?.kill();
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, currentY / maxScroll));
        const travel = mobile ? Math.max(0, window.innerHeight * .65 - 48) : Math.max(120, window.innerHeight * 0.56);
        animation = gsap.to(cat.current, {
          y: progress * travel,
          duration: mobile ? .8 : .55,
          ease: "power2.out",
        });
      }

      idleTimer = setTimeout(() => setState("stretch"), 1000);
      sleepTimer = setTimeout(() => setState("sleep"), 2300);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(idleTimer);
      clearTimeout(sleepTimer);
      animation?.kill();
      window.removeEventListener("scroll", onScroll);
    };
  }, [active, mobile]);

  useEffect(() => {
    if (!active) return;
    const speed =
      state === "run" ? 140 : state === "play" ? 230 : state === "walk" ? 220 : state === "stretch" ? 420 : 860;
    const interval = setInterval(() => {
      if (!document.hidden) setFrame((value) => (value + 1) % 4);
    }, speed);
    return () => clearInterval(interval);
  }, [active, state]);

  if (hidden && !mobile) return null;

  return (
    <aside className={styles.companion} aria-label="Right-side scroll cat">
      <button
        ref={cat}
        type="button"
        className={styles.cat}
        data-state={reduced ? "sleep" : state}
        aria-label="Play with the right-side cat"
        tabIndex={mobile ? -1 : 0}
        aria-hidden={mobile || undefined}
        onClick={() => {
          if (!active) return;
          setState("play");
          setFrame(0);
        }}
      >
        <span
          className={styles.sprite}
          style={
            {
              backgroundImage: `url(${journalConfig.sprites})`,
              backgroundPosition: `${((active ? frame : 0) * 100) / 3}% ${rows[reduced ? "sleep" : state] * 20}%`,
            } as CSSProperties
          }
        />
      </button>
    </aside>
  );
}
