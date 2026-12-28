"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./seasonal-theme.module.css";

export type Season = "spring" | "summer" | "autumn" | "winter";
export type TimeOfDay = "sunrise" | "day" | "sunset" | "night";

const DEFAULT_TIMEZONE = "Asia/Kolkata";
const THEME_EVENT = "seasonal-theme-change";

let sharedSeason: Season | "auto" = "auto";
let sharedTime: TimeOfDay | "auto" = "auto";
let activeForegroundCanvases = 0;

function acquireForegroundCanvas() {
  activeForegroundCanvases += 1;
  notifyThemeChange();
}

function releaseForegroundCanvas() {
  activeForegroundCanvases = Math.max(0, activeForegroundCanvases - 1);
  notifyThemeChange();
}

function notifyThemeChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(THEME_EVENT));
  }
}

function detectSeasonAndTime(timeZone = DEFAULT_TIMEZONE): { season: Season; time: TimeOfDay } {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    month: "numeric",
    hour: "numeric",
    hour12: false,
  }).formatToParts(now);

  const month = Number(parts.find((p) => p.type === "month")?.value ?? now.getMonth() + 1);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? now.getHours());

  let season: Season = "spring";
  if (month >= 3 && month <= 5) season = "spring";
  else if (month >= 6 && month <= 8) season = "summer";
  else if (month >= 9 && month <= 11) season = "autumn";
  else season = "winter";

  let time: TimeOfDay = "day";
  if (hour >= 5 && hour < 8) time = "sunrise";
  else if (hour >= 8 && hour < 17) time = "day";
  else if (hour >= 17 && hour < 20) time = "sunset";
  else time = "night";

  return { season, time };
}

interface Particle {
  x: number;
  y: number;
  depth: number; // 0.35 (far) -> 1.0 (near) for parallax speed, scale & soft shadow
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  tumble: number;
  tumbleSpeed: number;
  swayOffset: number;
  swayAmp: number;
  alpha: number;
  tint: string;
  highlight: string;
}

const SEASON_COLORS: Record<Season, Array<{ base: string; highlight: string }>> = {
  spring: [
    { base: "#F6A7B8", highlight: "#FFF2F5" },
    { base: "#F8C1C9", highlight: "#FFF7F8" },
    { base: "#F29BB0", highlight: "#FFEAEF" },
  ],
  summer: [
    { base: "#FFE3A3", highlight: "#FFFDF4" },
    { base: "#FFD29D", highlight: "#FFF8E8" },
    { base: "#F8C1C9", highlight: "#FFF6F0" },
  ],
  autumn: [
    { base: "#D87A56", highlight: "#F5B895" },
    { base: "#C96A4B", highlight: "#EFA98B" },
    { base: "#E0A463", highlight: "#F9D9A8" },
  ],
  winter: [
    { base: "#FFFDFB", highlight: "#FFFFFF" },
    { base: "#FFF5F2", highlight: "#FFFFFF" },
    { base: "#FDEEE9", highlight: "#FFFFFF" },
  ],
};

function spawnParticle(season: Season, width: number, height: number, randomY: boolean): Particle {
  const palette = SEASON_COLORS[season];
  const color = palette[Math.floor(Math.random() * palette.length)];
  const depth = 0.4 + Math.random() * 0.6; // parallax depth layer

  if (season === "summer") {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 18,
      depth,
      vx: (Math.random() - 0.5) * 7 * depth,
      vy: -(6 + Math.random() * 10) * depth,
      size: (2.2 + Math.random() * 3.8) * depth,
      angle: 0,
      spin: 0,
      tumble: Math.random() * Math.PI * 2,
      tumbleSpeed: 0.8 + Math.random() * 0.6,
      swayOffset: Math.random() * Math.PI * 2,
      swayAmp: 8 + Math.random() * 10,
      alpha: (0.3 + Math.random() * 0.45) * depth,
      tint: color.base,
      highlight: color.highlight,
    };
  }

  if (season === "winter") {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -16,
      depth,
      vx: (Math.random() - 0.45) * 9 * depth,
      // Slow, gentle realistic snowfall scaled by parallax depth
      vy: (11 + Math.random() * 16) * depth,
      size: (2.4 + Math.random() * 4.4) * depth,
      angle: 0,
      spin: 0,
      tumble: Math.random() * Math.PI * 2,
      tumbleSpeed: 0.4 + Math.random() * 0.5,
      swayOffset: Math.random() * Math.PI * 2,
      swayAmp: 10 + Math.random() * 14,
      alpha: 0.55 + 0.4 * depth,
      tint: color.base,
      highlight: color.highlight,
    };
  }

  // Spring cherry blossom petals & Autumn leaves — slow graceful fall with 3D tumble
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -24,
    depth,
    vx: (Math.random() - 0.35) * 11 * depth,
    vy: (season === "autumn" ? 14 : 11) * depth + Math.random() * 10 * depth,
    size: (season === "autumn" ? 8.5 : 7.5) * depth + Math.random() * 3.5 * depth,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.7,
    tumble: Math.random() * Math.PI * 2,
    tumbleSpeed: 0.9 + Math.random() * 0.9,
    swayOffset: Math.random() * Math.PI * 2,
    swayAmp: 14 + Math.random() * 18,
    alpha: 0.52 + 0.38 * depth,
    tint: color.base,
    highlight: color.highlight,
  };
}

function updateSharedSeason(next: Season | "auto") {
  sharedSeason = next;
  notifyThemeChange();
}

function updateSharedTime(next: TimeOfDay | "auto") {
  sharedTime = next;
  notifyThemeChange();
}

export function SeasonalTheme({ showSwitcher = false }: { showSwitcher?: boolean }) {
  const [seasonOverride, setSeasonOverrideState] = useState<Season | "auto">(sharedSeason);
  const [timeOverride, setTimeOverrideState] = useState<TimeOfDay | "auto">(sharedTime);
  const [open, setOpen] = useState(false);
  const [detected, setDetected] = useState<{ season: Season; time: TimeOfDay }>({
    season: "spring",
    time: "day",
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const setSeasonOverride = (next: Season | "auto") => {
    setSeasonOverrideState(next);
    updateSharedSeason(next);
  };

  const setTimeOverride = (next: TimeOfDay | "auto") => {
    setTimeOverrideState(next);
    updateSharedTime(next);
  };

  useEffect(() => {
    const sync = () => {
      setSeasonOverrideState(sharedSeason);
      setTimeOverrideState(sharedTime);
    };
    window.addEventListener(THEME_EVENT, sync);
    return () => window.removeEventListener(THEME_EVENT, sync);
  }, []);

  useEffect(() => {
    const update = () => setDetected(detectSeasonAndTime(DEFAULT_TIMEZONE));
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, []);

  const activeSeason: Season = seasonOverride === "auto" ? detected.season : seasonOverride;
  const activeTime: TimeOfDay = timeOverride === "auto" ? detected.time : timeOverride;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.season = activeSeason;
    root.dataset.time = activeTime;
    return () => {
      delete root.dataset.season;
      delete root.dataset.time;
    };
  }, [activeSeason, activeTime]);

  useEffect(() => {
    if (!showSwitcher) return;
    acquireForegroundCanvas();
    return () => {
      releaseForegroundCanvas();
    };
  }, [showSwitcher]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    let sunGlow: CanvasGradient | null = null;

    const buildSunGlow = () => {
      if (activeTime !== "sunrise" && activeTime !== "sunset" && activeSeason !== "summer") {
        sunGlow = null;
        return;
      }
      const sunX = activeTime === "sunset" ? width * 0.16 : width * 0.84;
      const sunY = height * 0.06;
      const radius = Math.max(width, height) * 0.48;
      const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, radius);
      if (activeTime === "sunrise") {
        glow.addColorStop(0, "rgba(255, 214, 178, 0.34)");
        glow.addColorStop(0.45, "rgba(248, 193, 201, 0.14)");
        glow.addColorStop(1, "rgba(255, 214, 178, 0)");
      } else if (activeTime === "sunset") {
        glow.addColorStop(0, "rgba(246, 167, 184, 0.28)");
        glow.addColorStop(0.5, "rgba(231, 201, 165, 0.14)");
        glow.addColorStop(1, "rgba(246, 167, 184, 0)");
      } else {
        glow.addColorStop(0, "rgba(255, 232, 176, 0.26)");
        glow.addColorStop(0.5, "rgba(255, 216, 168, 0.09)");
        glow.addColorStop(1, "rgba(255, 232, 176, 0)");
      }
      sunGlow = glow;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildSunGlow();
    };
    resize();

    const count = activeSeason === "winter" ? 28 : activeSeason === "summer" ? 20 : 18;
    const particles: Particle[] = Array.from({ length: count }, () =>
      spawnParticle(activeSeason, width, height, true),
    );
    particles.sort((a, b) => a.depth - b.depth);

    const shadowDirX = activeTime === "sunset" ? 3.5 : -2.5;
    let rafId = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Pause the background layout canvas while the Book Intro foreground canvas is open.
      const yieldedToForeground = !showSwitcher && activeForegroundCanvases > 0;
      if (document.visibilityState === "visible" && !yieldedToForeground) {
        ctx.clearRect(0, 0, width, height);
        const t = now * 0.001;

        if (sunGlow) {
          ctx.fillStyle = sunGlow;
          ctx.fillRect(0, 0, width, height);
        }

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const sway = Math.sin(t * 0.75 + p.swayOffset) * p.swayAmp;
          p.x += (p.vx + sway * 0.35) * dt;
          p.y += p.vy * dt;
          p.angle += p.spin * dt;
          p.tumble += p.tumbleSpeed * dt;

          const outOfBounds =
            activeSeason === "summer"
              ? p.y < -24 || p.x < -36 || p.x > width + 36
              : p.y > height + 28 || p.x < -36 || p.x > width + 36;
          if (outOfBounds) {
            particles[i] = spawnParticle(activeSeason, width, height, false);
            continue;
          }

          const ox = shadowDirX * p.depth;
          const oy = 4.2 * p.depth;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);

          if (activeSeason === "spring") {
            const squash = 0.45 + 0.55 * Math.abs(Math.cos(p.tumble));
            ctx.scale(1, squash);
            // Lightweight offset shadow pass (avoids expensive per-particle shadowBlur).
            ctx.globalAlpha = p.alpha * 0.22;
            ctx.fillStyle = "#4A3A3D";
            ctx.beginPath();
            ctx.moveTo(ox, -p.size * 0.85 + oy);
            ctx.bezierCurveTo(p.size * 0.75 + ox, -p.size * 0.9 + oy, p.size * 0.7 + ox, p.size * 0.55 + oy, ox, p.size + oy);
            ctx.bezierCurveTo(-p.size * 0.7 + ox, p.size * 0.55 + oy, -p.size * 0.75 + ox, -p.size * 0.9 + oy, ox, -p.size * 0.85 + oy);
            ctx.fill();

            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.tint;
            ctx.beginPath();
            ctx.moveTo(0, -p.size * 0.85);
            ctx.bezierCurveTo(p.size * 0.75, -p.size * 0.9, p.size * 0.7, p.size * 0.55, 0, p.size);
            ctx.bezierCurveTo(-p.size * 0.7, p.size * 0.55, -p.size * 0.75, -p.size * 0.9, 0, -p.size * 0.85);
            ctx.fill();
          } else if (activeSeason === "autumn") {
            const squash = 0.4 + 0.6 * Math.abs(Math.cos(p.tumble));
            ctx.scale(squash, 1);
            ctx.globalAlpha = p.alpha * 0.22;
            ctx.fillStyle = "#4A3A3D";
            ctx.beginPath();
            ctx.moveTo(ox, -p.size + oy);
            ctx.quadraticCurveTo(p.size * 0.8 + ox, -p.size * 0.1 + oy, ox, p.size + oy);
            ctx.quadraticCurveTo(-p.size * 0.8 + ox, -p.size * 0.1 + oy, ox, -p.size + oy);
            ctx.fill();

            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.tint;
            ctx.beginPath();
            ctx.moveTo(0, -p.size);
            ctx.quadraticCurveTo(p.size * 0.8, -p.size * 0.1, 0, p.size);
            ctx.quadraticCurveTo(-p.size * 0.8, -p.size * 0.1, 0, -p.size);
            ctx.fill();
          } else if (activeSeason === "winter") {
            // Soft offset shadow + warm-white snowflake core (zero shadowBlur / gradient allocs).
            ctx.globalAlpha = p.alpha * 0.16;
            ctx.fillStyle = "#4A3A3D";
            ctx.beginPath();
            ctx.arc(ox * 0.65, oy * 0.65, p.size * 0.95, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.highlight;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.82, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const pulse = 0.75 + 0.25 * Math.sin(p.tumble);
            ctx.globalAlpha = p.alpha * pulse * 0.45;
            ctx.fillStyle = p.tint;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 1.25, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = p.alpha * pulse;
            ctx.fillStyle = p.highlight;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    window.addEventListener("resize", resize);
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [activeSeason, activeTime, showSwitcher]);

  return (
    <>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      {showSwitcher && (
        <aside className={styles.switcher} aria-label="Seasonal theme preview">
          {open && (
            <div className={`glass-panel ${styles.panel}`}>
              <div className={styles.group}>
                <span className={styles.label}>Season</span>
                <div className={styles.row}>
                  {(["auto", "spring", "summer", "autumn", "winter"] as const).map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={styles.chip}
                      data-active={seasonOverride === item}
                      onClick={() => setSeasonOverride(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
              <div className={styles.group}>
                <span className={styles.label}>Light</span>
                <div className={styles.row}>
                  {(["auto", "sunrise", "day", "sunset", "night"] as const).map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={styles.chip}
                      data-active={timeOverride === item}
                      onClick={() => setTimeOverride(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          <button
            type="button"
            className={`glass-card ${styles.trigger}`}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span>{activeSeason}</span>
            <span className={styles.dot} aria-hidden="true" />
            <span>{activeTime}</span>
          </button>
        </aside>
      )}
    </>
  );
}
