"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { SiCplusplus, SiGo, SiRust } from "react-icons/si";
import { useCatPreferences } from "@/components/journal/cat-preferences";
import { footerStory, type FooterChapter } from "@/config/footer-story";
import styles from "./footer-ribbon-scene.module.css";

const icons = { cpp: SiCplusplus, go: SiGo, rust: SiRust };
const media = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
const subscribe = (notify: () => void) => {
  const query = matchMedia(media);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
const assets = ["makima", "cat", "crab"].map(name => `${footerStory.artwork}${name}.webp`);
// C++ and Go share a dialogue beat; Rust has extra time for its entrance and chase.
const SCENE_SECONDS = 6.5;
const ENTRANCE_SECONDS = 1.2;

const DISCORD_HANDLE = "anshu14004";

/** A single gently paced sequence, followed by an indefinite resting pose. */
export function FooterRibbonScene() {
  const root = useRef<HTMLElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const preferences = useCatPreferences();
  const canAnimate = useSyncExternalStore(subscribe, () => matchMedia(media).matches, () => false);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const [ready, setReady] = useState(false);
  const [copiedDiscord, setCopiedDiscord] = useState(false);
  const [phase, setPhase] = useState<FooterChapter | "ending">("cpp");
  const animated = ready && canAnimate && !preferences.hidden;
  const running = animated && visible && foreground && !preferences.paused;

  useEffect(() => {
    if (!root.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(root.current);
    const onVisibility = () => setForeground(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", onVisibility); };
  }, []);

  useEffect(() => {
    if (!canAnimate || !visible || preferences.hidden || ready) return;
    let cancelled = false;
    const images = assets.map(src => { const image = new window.Image(); image.src = src; return image; });
    Promise.all(images.map(image => image.decode())).then(() => {
      if (!cancelled) setReady(true);
    }).catch(() => { /* A failed sprite keeps the complete still and dialogue usable. */ });
    return () => { cancelled = true; };
  }, [canAnimate, visible, preferences.hidden, ready]);

  useEffect(() => {
    if (!animated || !root.current) return;
    const select = gsap.utils.selector(root);
    const cat = select("[data-cat]")[0] as HTMLElement;
    const sprite = select("[data-cat-sprite]")[0] as HTMLElement;
    const heart = select("[data-heart]")[0] as HTMLElement;
    const calm = select("[data-calm]")[0] as HTMLElement;
    const dialogue = select("[data-dialogue]")[0] as HTMLElement;
    const currentFrame = select("[data-current-frame]")[0] as HTMLElement;
    const nextFrame = select("[data-next-frame]")[0] as HTMLElement;
    const crab = select("[data-crab]")[0] as HTMLElement;
    const context = gsap.context(() => {
      const frame = (index: number) => {
        currentFrame.style.backgroundPosition = `${(index % 4) * 100 / 3}% ${index < 4 ? 0 : 100}%`;
        nextFrame.style.opacity = "0";
        // Keep the walking and resting rows on the same illustrated ground line.
        sprite.style.top = index < 4 ? "10%" : "0";
      };
      const pose = (chapter: FooterChapter | "ending") => {
        setPhase(chapter);
      };
      gsap.set(cat, { left: "78%" });
      gsap.set(crab, { left: "90%", opacity: 0 });
      gsap.set(sprite, { scaleX: 1, scaleY: 1 });
      frame(4);
      const story = gsap.timeline({ paused: true, defaults: { ease: "sine.inOut" } });
      // A short dissolve avoids abrupt dialogue and character-pose changes.
      const say = (chapter: FooterChapter | "ending", at: number) => {
        story.to(dialogue, { opacity: 0, duration: 0.25 }, at);
        story.call(() => pose(chapter), [], at + 0.25);
        story.to(dialogue, { opacity: 1, duration: 0.55 }, at + 0.25);
        story.to(heart, { opacity: chapter === "go" ? 1 : 0, duration: 0.75 }, at);
        story.to(calm, { opacity: chapter === "go" ? 0 : 1, duration: 0.75 }, at);
      };
      const walk = (at: number, left: string, duration: number, direction: 1 | -1) => {
        const cursor = { frame: 0 };
        story.set(sprite, { scaleX: direction, scaleY: 1 }, at);
        story.to(cat, { left, duration, ease: "sine.inOut" }, at);
        story.to(cursor, { frame: duration * 8, duration, ease: "sine.inOut", onUpdate: () => {
          const index = Math.floor(cursor.frame) % 4;
          frame(index);
          nextFrame.style.backgroundPosition = `${((index + 1) % 4) * 100 / 3}% 0%`;
          // Blend only the last part of each step; never scroll across sprite cells.
          const blend = Math.max(0, ((cursor.frame % 1) - 0.65) / 0.35);
          nextFrame.style.opacity = String(blend * blend * (3 - 2 * blend));
        } }, at);
      };
      const cpp = (at: number) => {
        say("cpp", at);
        story.set(cat, { left: "78%" }, at);
        walk(at + 0.6, "24%", 4.4, 1);
        story.call(() => frame(4), [], at + 5);
        story.to({}, { duration: 1.5 }, at + 5);
      };
      const go = (at: number) => {
        say("go", at);
        story.to(sprite, { opacity: 0, duration: 0.3 }, at + 0.6);
        story.call(() => frame(5), [], at + 0.9);
        story.to(sprite, { opacity: 1, duration: 0.6 }, at + 0.9);
        story.set(cat, { left: "24%" }, at);
        story.set(sprite, { scaleX: 1, scaleY: 1 }, at);
        story.to(sprite, { scaleY: 1.025, duration: 1.1, repeat: 3, yoyo: true }, at + 1.5);
      };
      const rust = (at: number) => {
        say("rust", at);
        story.to(sprite, { opacity: 0, duration: 0.3 }, at + 0.6);
        story.call(() => frame(6), [], at + 0.9);
        story.to(sprite, { opacity: 1, duration: 0.6 }, at + 0.9);
        story.set(cat, { left: "24%" }, at);
        story.set(sprite, { scaleX: 1, scaleY: 1 }, at);
        // Let the visitor arrive, then hold eye contact before the playful chase.
        story.to(crab, { opacity: 1, duration: 0.9 }, at + 0.7);
        story.to(crab, { left: "44%", duration: 2.8 }, at + 0.7);
        story.to(sprite, { rotation: -3, duration: 0.7, repeat: 1, yoyo: true }, at + 2.5);
        story.call(() => frame(7), [], at + 4.1);
        story.to(crab, { left: "84%", rotation: 3, duration: 4 }, at + 4.8);
        walk(at + 5, "64%", 4, -1);
        story.set(sprite, { scaleX: 1 }, at + 9);
        story.call(() => frame(7), [], at + 9);
        story.to(crab, { rotation: 0, duration: 0.7 }, at + 9);
        say("ending", at + 9.8);
        walk(at + 10.2, "24%", 4.4, 1);
        story.to(crab, { left: "48%", duration: 4.4 }, at + 10.2);
        story.call(() => frame(5), [], at + 14.6);
      };
      cpp(ENTRANCE_SECONDS);
      go(ENTRANCE_SECONDS + SCENE_SECONDS);
      rust(ENTRANCE_SECONDS + SCENE_SECONDS * 2);
      timeline.current = story;
    }, root);
    return () => { context.revert(); timeline.current = null; };
  }, [animated]);

  useEffect(() => {
    if (running) timeline.current?.resume(); else timeline.current?.pause();
  }, [running, animated]);
  const selected = phase === "ending" ? "rust" : phase;
  const Icon = icons[selected];

  const handleCopyDiscord = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(DISCORD_HANDLE);
    }
    setCopiedDiscord(true);
    window.setTimeout(() => setCopiedDiscord(false), 1800);
  };

  return <section ref={root} className={styles.story} data-hidden={preferences.hidden} aria-label={footerStory.title}>
    {!preferences.hidden && <>
      <div className={styles.stage} data-animated={animated}>
        <div data-dialogue className={styles.dialogue}>
          <p aria-live="polite" aria-atomic="true">{phase === "ending" ? footerStory.ending : footerStory.chapters[phase].dialogue}</p>
          {phase !== "ending" && <div className={styles.language}><Icon aria-hidden="true" /><span>{footerStory.chapters[selected].label}</span></div>}
        </div>
        <div className={styles.fallback} aria-hidden="true">
          <Image src="/images/journal/footer-ribbon/characters-v2.webp" alt="" fill loading="eager" sizes="(max-width: 768px) calc(100vw - 48px), 1120px" />
        </div>
        {animated && <div className={styles.cast} aria-hidden="true">
          <div data-calm className={styles.makima} style={{ backgroundImage: `url(${assets[0]})` }} />
          <div data-heart className={`${styles.makima} ${styles.heart}`} style={{ backgroundImage: `url(${assets[0]})` }} />
          <div data-cat className={styles.cat}>
            <div data-cat-sprite className={styles.catSprite}>
              <div data-current-frame className={styles.catFrame} style={{ backgroundImage: `url(${assets[1]})` }} />
              <div data-next-frame className={`${styles.catFrame} ${styles.nextFrame}`} style={{ backgroundImage: `url(${assets[1]})` }} />
            </div>
          </div>
          <div data-crab className={styles.crab} style={{ backgroundImage: `url(${assets[2]})` }} />
        </div>}

      </div>
      <div className={styles.discordDock}>
        <button
          type="button"
          onClick={handleCopyDiscord}
          className={styles.discordCard}
          aria-label={`Copy Discord handle ${DISCORD_HANDLE}`}
          title="Click to copy Discord handle"
        >
          <span className={styles.discordIconWrap} aria-hidden="true">
            <Image
              src="/images/discord-pastel-icon.jpg"
              alt=""
              width={56}
              height={56}
              className={styles.discordIcon}
            />
          </span>
          <span className={styles.discordMeta}>
            <span className={styles.discordHandle}>
              @{DISCORD_HANDLE}
              {copiedDiscord ? <span className={styles.discordCopied}>Copied!</span> : null}
            </span>
            <span className={styles.discordHook}>Let&apos;s talk tech</span>
          </span>
        </button>
      </div>
      <div className={styles.controls} role="group" aria-label="Animation controls">
        {canAnimate && <>
          <button type="button" aria-pressed={preferences.paused} onClick={preferences.togglePaused}>{preferences.paused ? "Resume" : "Pause"}</button>
        </>}
        <button type="button" onClick={preferences.toggleHidden}>Hide scene</button>
      </div>
    </>}
    <aside className={styles.signature} aria-label="A note from Anshul">
      {footerStory.signature.map(line => <p key={line}>{line}</p>)}
    </aside>
    {preferences.hidden && <div className={styles.controls}><button type="button" onClick={preferences.toggleHidden}>Show scene</button></div>}
  </section>;
}
