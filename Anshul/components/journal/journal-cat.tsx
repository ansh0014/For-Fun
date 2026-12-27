"use client";

import { useEffect, useRef, useState } from "react";
import { journalConfig } from "@/config/journal";
import { SiGo } from "react-icons/si";
import { useCatPreferences } from "./cat-preferences";
import styles from "./journal-cat.module.css";

type FooterPhase = "sleep" | "go-arriving" | "playing";

/** Soft synthesized cat "mrrp/meow" chirp played only on user click (zero external audio files). */
function playCatMeow() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    overtone.type = "sine";

    // Gentle upward-then-downward cat meow pitch contour.
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.24);
    osc.frequency.exponentialRampToValueAtTime(470, now + 0.36);

    overtone.frequency.setValueAtTime(1040, now);
    overtone.frequency.exponentialRampToValueAtTime(1680, now + 0.11);
    overtone.frequency.exponentialRampToValueAtTime(940, now + 0.36);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1150, now);
    filter.Q.setValueAtTime(2.2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.35, now);

    osc.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 0.4);
    overtone.stop(now + 0.4);
    osc.onended = () => {
      ctx.close().catch(() => {});
    };
  } catch {
    // Ignore audio errors if blocked by browser policy.
  }
}

export function JournalCat({ placement }: { placement: "intro" | "footer" }) {
  const { hidden, paused, reduced } = useCatPreferences();
  const [frame, setFrame] = useState(0);
  const [phase, setPhase] = useState<FooterPhase>(placement === "footer" ? "sleep" : "sleep");
  const root = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(false);
  const manualTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const moving = !paused && !reduced && !hidden;

  // Track footer/intro visibility so animations pause cleanly when off-screen.
  useEffect(() => {
    if (!moving) return;
    const observer = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.2 },
    );
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, [moving]);

  // Sprite frame ticker.
  useEffect(() => {
    if (!moving) return;
    const speed = phase === "playing" ? 260 : 880;
    const interval = setInterval(() => {
      if (visibleRef.current && !document.hidden) {
        setFrame((value) => (value + 1) % 4);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [moving, phase]);

  // Footer story loop: cat sleeps -> Go symbol floats in -> cat wakes up & plays with Go -> curls back to sleep.
  useEffect(() => {
    if (placement !== "footer" || !moving) return;
    let stepTimer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    const runCycle = () => {
      if (cancelled) return;
      if (!visibleRef.current || document.hidden) {
        stepTimer = setTimeout(runCycle, 800);
        return;
      }
      setPhase("sleep");
      stepTimer = setTimeout(() => {
        if (cancelled) return;
        setPhase("go-arriving");
        stepTimer = setTimeout(() => {
          if (cancelled) return;
          setFrame(0);
          setPhase("playing");
          stepTimer = setTimeout(() => {
            if (cancelled) return;
            runCycle();
          }, 3400);
        }, 900);
      }, 2800);
    };

    stepTimer = setTimeout(runCycle, 400);
    return () => {
      cancelled = true;
      if (stepTimer) clearTimeout(stepTimer);
    };
  }, [placement, moving]);

  useEffect(
    () => () => {
      if (manualTimer.current) clearTimeout(manualTimer.current);
    },
    [],
  );

  if (hidden) return null;

  // Row 3 = curled sleeping cat, Row 5 = playful paw-batting cat.
  const row = phase === "playing" ? 5 : 3;

  const triggerPlay = () => {
    playCatMeow();
    if (!moving) return;
    setPhase("playing");
    setFrame(0);
    if (manualTimer.current) clearTimeout(manualTimer.current);
    manualTimer.current = setTimeout(() => setPhase("sleep"), 2600);
  };

  return (
    <div
      ref={root}
      className={`${styles.scene} ${styles[placement]}`}
      data-moving={moving}
      data-phase={reduced ? "sleep" : phase}
    >
      <button
        type="button"
        onClick={triggerPlay}
        className={styles.cat}
        aria-label="Play with the ivory cat"
      >
        <span
          className={styles.sprite}
          style={{
            backgroundImage: `url(${journalConfig.sprites})`,
            backgroundPosition: `${((moving ? frame : 0) * 100) / 3}% ${row * 20}%`,
          }}
        />
      </button>

      {placement === "footer" && (
        <>
          <span className={styles.zzz} aria-hidden="true">
            z z
          </span>
          <button
            type="button"
            onClick={triggerPlay}
            className={styles.go}
            aria-label="Go language symbol — click to play with the cat"
          >
            <SiGo size={54} aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}

export function CatControls() {
  const { hidden, paused, toggleHidden, togglePaused } = useCatPreferences();
  return (
    <aside className={styles.controls} aria-label="Cat companion settings">
      {!hidden && (
        <button aria-pressed={paused} onClick={togglePaused}>
          {paused ? "Resume cat" : "Pause cat"}
        </button>
      )}
      <button aria-pressed={hidden} onClick={toggleHidden}>
        {hidden ? "Show cat" : "Hide cat"}
      </button>
    </aside>
  );
}
