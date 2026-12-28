"use client";

import { useEffect, useRef, useState } from "react";
import { SiC, SiCplusplus, SiDocker, SiGithub, SiKubernetes } from "react-icons/si";
import { journalConfig } from "@/config/journal";
import { useCatPreferences } from "@/components/journal/cat-preferences";
import styles from "./book-intro.module.css";

type SpriteMode = "walk" | "run" | "sit" | "sleep" | "stretch" | "play";
type StoryBeat = "c" | "cpp" | "github" | "docker" | "kubernetes";

interface StoryStep {
  beat: StoryBeat | null;
  mode: SpriteMode;
  durationMs: number;
}

const ROW: Record<SpriteMode, number> = {
  walk: 0,
  run: 1,
  sit: 2,
  sleep: 3,
  stretch: 4,
  play: 5,
};

const FRAME_MS: Record<SpriteMode, number> = {
  run: 130,
  walk: 190,
  play: 220,
  stretch: 380,
  sit: 780,
  sleep: 780,
};

const STORY_CAPTION: Record<StoryBeat, string> = {
  c: "building...",
  cpp: "compiling...",
  github: "pr merged",
  docker: "packing...",
  kubernetes: "scaling pods",
};

/**
 * Cooperative generator coroutine driving the 4-act developer story:
 * Code (C/C++) -> GitHub -> Docker -> Kubernetes -> brief rest.
 */
function* storyCoroutine(): Generator<StoryStep, never, void> {
  while (true) {
    yield { beat: Math.random() < 0.5 ? "c" : "cpp", mode: "play", durationMs: 2600 };
    yield { beat: "github", mode: "play", durationMs: 2600 };
    yield { beat: "docker", mode: "play", durationMs: 2600 };
    yield { beat: "kubernetes", mode: "play", durationMs: 3000 };
    yield { beat: null, mode: Math.random() < 0.5 ? "stretch" : "sleep", durationMs: 1800 };
  }
}

function StoryIcon({ beat }: { beat: StoryBeat }) {
  switch (beat) {
    case "c":
      return <SiC size={22} aria-hidden="true" />;
    case "cpp":
      return <SiCplusplus size={22} aria-hidden="true" />;
    case "github":
      return <SiGithub size={22} aria-hidden="true" />;
    case "docker":
      return <SiDocker size={24} aria-hidden="true" />;
    case "kubernetes":
      return <SiKubernetes size={24} className={styles.k8sWheel} aria-hidden="true" />;
  }
}

/**
 * Book-intro cat with single-loop rAF movement + sprite stepping (zero per-frame React re-renders)
 * and a generator coroutine for the 4-act story progression.
 */
export function IntroRoamingCat() {
  const { hidden, paused, reduced } = useCatPreferences();
  const [facingRight, setFacingRight] = useState(true);
  const [beat, setBeat] = useState<StoryBeat | null>(null);

  const wrapRef = useRef<HTMLDivElement>(null);
  const spriteRef = useRef<HTMLSpanElement>(null);
  const pauseUntilRef = useRef(0);
  const modeRef = useRef<SpriteMode>("walk");
  const frameRef = useRef(0);
  const frameElapsedRef = useRef(0);
  const speedRef = useRef(120);
  const facingRef = useRef(true);
  const active = !hidden && !paused && !reduced;

  useEffect(() => {
    const el = wrapRef.current;
    const sprite = spriteRef.current;
    if (!active || !el || !sprite) return;

    const applySprite = () => {
      const row = ROW[modeRef.current];
      const col = frameRef.current;
      sprite.style.backgroundPosition = `${(col * 100) / 3}% ${row * 20}%`;
      sprite.style.transform = facingRef.current ? "scaleX(1)" : "scaleX(-1)";
    };

    const setMode = (next: SpriteMode) => {
      modeRef.current = next;
      frameRef.current = 0;
      frameElapsedRef.current = 0;
      applySprite();
    };

    const setFacing = (right: boolean) => {
      if (facingRef.current !== right) {
        facingRef.current = right;
        setFacingRight(right);
        applySprite();
      }
    };

    const getBounds = () => {
      const parent = el.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      const catW = el.offsetWidth || 92;
      const catH = el.offsetHeight || 92;
      const pad = 16;
      return {
        minX: pad,
        maxX: Math.max(pad, w - catW - pad),
        minY: pad + 18,
        maxY: Math.max(pad + 18, h - catH - pad),
      };
    };

    const story = storyCoroutine();
    const bounds0 = getBounds();
    let posX = bounds0.minX + Math.random() * (bounds0.maxX - bounds0.minX) * 0.3;
    let posY = bounds0.minY + Math.random() * (bounds0.maxY - bounds0.minY);
    let targetX = bounds0.minX + Math.random() * (bounds0.maxX - bounds0.minX);
    let targetY = bounds0.minY + Math.random() * (bounds0.maxY - bounds0.minY);

    const startTravel = (dx: number) => {
      const fast = Math.random() < 0.35;
      speedRef.current = fast ? 210 : 120;
      setBeat(null);
      setMode(fast ? "run" : "walk");
      setFacing(dx >= 0);
    };

    const handleResize = () => {
      const b = getBounds();
      posX = Math.max(b.minX, Math.min(b.maxX, posX));
      posY = Math.max(b.minY, Math.min(b.maxY, posY));
      targetX = Math.max(b.minX, Math.min(b.maxX, targetX));
      targetY = Math.max(b.minY, Math.min(b.maxY, targetY));
    };

    startTravel(targetX - posX);
    el.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const rawMs = now - lastTime;
      lastTime = now;
      const dtMs = Math.min(50, Math.max(0, rawMs));
      const dt = dtMs / 1000;

      if (!document.hidden) {
        // Step sprite animation directly in rAF (0 React re-renders).
        frameElapsedRef.current += dtMs;
        const interval = FRAME_MS[modeRef.current];
        if (frameElapsedRef.current >= interval) {
          frameElapsedRef.current %= interval;
          frameRef.current = (frameRef.current + 1) % 4;
          applySprite();
        }

        if (now >= pauseUntilRef.current) {
          const dx = targetX - posX;
          const dy = targetY - posY;
          const distance = Math.hypot(dx, dy);
          const step = speedRef.current * dt;

          if (distance <= step) {
            posX = targetX;
            posY = targetY;

            const b = getBounds();
            targetX = b.minX + Math.random() * (b.maxX - b.minX);
            targetY = b.minY + Math.random() * (b.maxY - b.minY);

            const nextAct = story.next().value;
            setBeat(nextAct.beat);
            setMode(nextAct.mode);
            pauseUntilRef.current = now + nextAct.durationMs;
          } else {
            if (pauseUntilRef.current > 0) {
              pauseUntilRef.current = 0;
              startTravel(dx);
            }
            posX += (dx / distance) * step;
            posY += (dy / distance) * step;
          }

          el.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("resize", handleResize);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [active]);

  if (hidden) return null;

  const advanceStoryManually = () => {
    if (!active) return;
    const sequence: StoryBeat[] = ["c", "cpp", "github", "docker", "kubernetes"];
    const nextIndex = beat ? (sequence.indexOf(beat) + 1) % sequence.length : 0;
    setBeat(sequence[nextIndex]);
    modeRef.current = "play";
    frameRef.current = 0;
    frameElapsedRef.current = 0;
    if (spriteRef.current) {
      spriteRef.current.style.backgroundPosition = `0% ${ROW.play * 20}%`;
    }
    pauseUntilRef.current = performance.now() + 2600;
  };

  return (
    <div
      ref={wrapRef}
      className={styles.roamingWrap}
      data-facing={facingRight ? "right" : "left"}
    >
      <button
        type="button"
        className={styles.roamingCat}
        aria-label="Play with the intro cat"
        onClick={advanceStoryManually}
      >
        <span
          ref={spriteRef}
          className={styles.roamingSprite}
          style={{
            backgroundImage: `url(${journalConfig.sprites})`,
            backgroundPosition: `0% ${ROW[reduced ? "sit" : "walk"] * 20}%`,
            transform: facingRight ? "scaleX(1)" : "scaleX(-1)",
          }}
        />
      </button>

      {beat && active && (
        <div className={styles.storyCluster}>
          <span className={styles.storyCaption}>{STORY_CAPTION[beat]}</span>
          <button
            type="button"
            className={styles.roamingToy}
            data-toy={beat}
            onClick={advanceStoryManually}
            aria-label={beat}
          >
            <StoryIcon beat={beat} />
            {beat === "kubernetes" && (
              <span className={styles.podOrbit} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
