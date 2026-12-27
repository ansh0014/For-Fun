"use client";

import { useEffect, useRef, useState } from "react";
import { SiC, SiCplusplus, SiDocker, SiGithub, SiKubernetes } from "react-icons/si";
import { journalConfig } from "@/config/journal";
import { useCatPreferences } from "@/components/journal/cat-preferences";
import styles from "./book-intro.module.css";

type SpriteMode = "walk" | "run" | "sit" | "sleep" | "stretch" | "play";
type StoryBeat = "c" | "cpp" | "github" | "docker" | "kubernetes";

const ROW: Record<SpriteMode, number> = {
  walk: 0,
  run: 1,
  sit: 2,
  sleep: 3,
  stretch: 4,
  play: 5,
};

const STORY_CAPTION: Record<StoryBeat, string> = {
  c: "building...",
  cpp: "compiling...",
  github: "pr merged",
  docker: "packing...",
  kubernetes: "scaling pods",
};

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
 * Book-intro cat with continuous requestAnimationFrame random movement across the whole screen
 * playing through a 4-act developer story: Code (C/C++) -> GitHub -> Docker -> Kubernetes.
 */
export function IntroRoamingCat() {
  const { hidden, paused, reduced } = useCatPreferences();
  const [spriteMode, setSpriteMode] = useState<SpriteMode>("walk");
  const [frame, setFrame] = useState(0);
  const [facingRight, setFacingRight] = useState(true);
  const [beat, setBeat] = useState<StoryBeat | null>(null);

  const wrapRef = useRef<HTMLDivElement>(null);
  const pauseUntilRef = useRef(0);
  const speedRef = useRef(120);
  const actRef = useRef(0); // 0: C/C++, 1: GitHub, 2: Docker, 3: Kubernetes, 4: brief rest
  const active = !hidden && !paused && !reduced;

  // Sprite frame ticker.
  useEffect(() => {
    if (!active) return;
    const intervalMs =
      spriteMode === "run"
        ? 130
        : spriteMode === "walk"
          ? 190
          : spriteMode === "play"
            ? 220
            : spriteMode === "stretch"
              ? 380
              : 780;
    const id = setInterval(() => {
      if (!document.hidden) setFrame((f) => (f + 1) % 4);
    }, intervalMs);
    return () => clearInterval(id);
  }, [active, spriteMode]);

  // Continuous requestAnimationFrame vector movement + 4-act story progression.
  useEffect(() => {
    const el = wrapRef.current;
    if (!active || !el) return;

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

    const bounds0 = getBounds();
    let posX = bounds0.minX + Math.random() * (bounds0.maxX - bounds0.minX) * 0.3;
    let posY = bounds0.minY + Math.random() * (bounds0.maxY - bounds0.minY);
    let targetX = posX;
    let targetY = posY;

    const pickNextTarget = () => {
      const b = getBounds();
      targetX = b.minX + Math.random() * (b.maxX - b.minX);
      targetY = b.minY + Math.random() * (b.maxY - b.minY);
      const fast = Math.random() < 0.35;
      speedRef.current = fast ? 210 : 120;
      setBeat(null);
      setSpriteMode(fast ? "run" : "walk");
      setFacingRight(targetX >= posX);
    };

    const handleResize = () => {
      const b = getBounds();
      posX = Math.max(b.minX, Math.min(b.maxX, posX));
      posY = Math.max(b.minY, Math.min(b.maxY, posY));
      targetX = Math.max(b.minX, Math.min(b.maxX, targetX));
      targetY = Math.max(b.minY, Math.min(b.maxY, targetY));
    };

    pickNextTarget();
    el.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!document.hidden && now >= pauseUntilRef.current) {
        const dx = targetX - posX;
        const dy = targetY - posY;
        const distance = Math.hypot(dx, dy);
        const step = speedRef.current * dt;

        if (distance <= step) {
          posX = targetX;
          posY = targetY;

          const currentAct = actRef.current;
          actRef.current = (currentAct + 1) % 5;

          const b = getBounds();
          targetX = b.minX + Math.random() * (b.maxX - b.minX);
          targetY = b.minY + Math.random() * (b.maxY - b.minY);

          if (currentAct === 0) {
            // Act 1: Code (C or C++)
            setBeat(Math.random() < 0.5 ? "c" : "cpp");
            setSpriteMode("play");
            setFrame(0);
            pauseUntilRef.current = now + 2600;
          } else if (currentAct === 1) {
            // Act 2: GitHub (PR merged)
            setBeat("github");
            setSpriteMode("play");
            setFrame(0);
            pauseUntilRef.current = now + 2600;
          } else if (currentAct === 2) {
            // Act 3: Docker (containerize)
            setBeat("docker");
            setSpriteMode("play");
            setFrame(0);
            pauseUntilRef.current = now + 2600;
          } else if (currentAct === 3) {
            // Act 4: Kubernetes (orchestrate & scale pods)
            setBeat("kubernetes");
            setSpriteMode("play");
            setFrame(0);
            pauseUntilRef.current = now + 3000;
          } else {
            // Brief satisfied stretch / nap after deploying before next cycle.
            setBeat(null);
            setSpriteMode(Math.random() < 0.5 ? "stretch" : "sleep");
            pauseUntilRef.current = now + 1800;
          }
        } else {
          if (pauseUntilRef.current > 0) {
            pauseUntilRef.current = 0;
            const fast = Math.random() < 0.35;
            speedRef.current = fast ? 210 : 120;
            setBeat(null);
            setSpriteMode(fast ? "run" : "walk");
            setFacingRight(dx >= 0);
          }
          posX += (dx / distance) * step;
          posY += (dy / distance) * step;
        }

        el.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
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
    setSpriteMode("play");
    setFrame(0);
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
          className={styles.roamingSprite}
          style={{
            backgroundImage: `url(${journalConfig.sprites})`,
            backgroundPosition: `${((active ? frame : 0) * 100) / 3}% ${ROW[reduced ? "sit" : spriteMode] * 20}%`,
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
