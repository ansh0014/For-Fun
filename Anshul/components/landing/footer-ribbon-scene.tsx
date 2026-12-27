"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { SiCplusplus, SiGo, SiRust } from "react-icons/si";
import { useCatPreferences } from "@/components/journal/cat-preferences";
import { footerStory, type FooterChapter } from "@/config/footer-story";
import styles from "./footer-ribbon-scene.module.css";

const icons = { cpp: SiCplusplus, go: SiGo, rust: SiRust };
const chapterIds: FooterChapter[] = ["cpp", "go", "rust"];
const media = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
const subscribe = (notify: () => void) => {
  const query = matchMedia(media);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
const assets = ["makima", "cat", "crab"].map(name => `${footerStory.artwork}${name}.webp`);

/** One finite story, with explicit scene selection and no continuous autoplay loop. */
export function FooterRibbonScene() {
  const root = useRef<HTMLElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const preferences = useCatPreferences();
  const canAnimate = useSyncExternalStore(subscribe, () => matchMedia(media).matches, () => false);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState<FooterChapter | "ending">("cpp");
  const [request, setRequest] = useState<{ chapter: FooterChapter | "all"; serial: number }>({ chapter: "all", serial: 0 });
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
    const makima = select("[data-makima]")[0] as HTMLElement;
    const crab = select("[data-crab]")[0] as HTMLElement;
    const context = gsap.context(() => {
      const frame = (index: number) => {
        sprite.style.backgroundPosition = `${(index % 4) * 100 / 3}% ${index < 4 ? 0 : 100}%`;
        // Keep the walking and resting rows on the same illustrated ground line.
        sprite.style.top = index < 4 ? "10%" : "0";
      };
      const pose = (chapter: FooterChapter | "ending") => {
        setPhase(chapter);
        makima.style.backgroundPosition = chapter === "go" ? "100% 0" : "0 0";
      };
      gsap.set(cat, { left: "24%" });
      gsap.set(crab, { left: "90%", opacity: 0 });
      gsap.set(sprite, { scaleX: 1, scaleY: 1 });
      frame(4);
      const story = gsap.timeline({ paused: true, defaults: { ease: "sine.inOut" } });
      const walk = (at: number, left: string, duration: number, direction: 1 | -1) => {
        const cursor = { frame: 0 };
        story.set(sprite, { scaleX: direction, scaleY: 1 }, at);
        story.to(cat, { left, duration, ease: "none" }, at);
        story.to(cursor, { frame: duration * 8, duration, ease: "none", onUpdate: () => frame(Math.floor(cursor.frame) % 4) }, at);
      };
      const cpp = (at: number) => {
        story.call(() => pose("cpp"), [], at);
        story.set(cat, { left: "78%" }, at);
        walk(at + 0.6, "24%", 4.4, 1);
        story.call(() => frame(4), [], at + 5);
        story.to({}, { duration: 1.5 }, at + 5);
      };
      const go = (at: number) => {
        story.call(() => { pose("go"); frame(5); }, [], at);
        story.set(cat, { left: "24%" }, at);
        story.set(sprite, { scaleX: 1, scaleY: 1 }, at);
        story.to(sprite, { scaleY: 1.025, duration: 1.25, repeat: 3, yoyo: true }, at + 0.3);
      };
      const rust = (at: number) => {
        story.call(() => { pose("rust"); frame(6); }, [], at);
        story.set(cat, { left: "24%" }, at);
        story.set(sprite, { scaleX: 1, scaleY: 1 }, at);
        story.to(crab, { opacity: 1, left: "44%", duration: 1.8 }, at + 0.3);
        story.to(sprite, { rotation: -4, duration: 0.5, repeat: 1, yoyo: true }, at + 0.8);
        story.call(() => frame(7), [], at + 2.2);
        story.to(crab, { left: "84%", rotation: 6, duration: 3.4 }, at + 2.6);
        walk(at + 2.8, "64%", 3.6, -1);
        story.set(sprite, { scaleX: 1 }, at + 6.4);
        story.call(() => frame(7), [], at + 6.4);
        story.to(crab, { rotation: 0, duration: 0.5 }, at + 6.4);
        story.call(() => pose("ending"), [], at + 7.8);
        walk(at + 8.2, "24%", 3.6, 1);
        story.to(crab, { left: "48%", duration: 3.6 }, at + 8.2);
        story.call(() => frame(5), [], at + 11.8);
      };
      if (request.chapter === "all") { cpp(0); go(6.7); rust(12.5); }
      else if (request.chapter === "cpp") cpp(0);
      else if (request.chapter === "go") go(0);
      else rust(0);
      timeline.current = story;
    }, root);
    return () => { context.revert(); timeline.current = null; };
  }, [animated, request]);

  useEffect(() => {
    if (running) timeline.current?.resume(); else timeline.current?.pause();
  }, [running, request, animated]);

  function choose(chapter: FooterChapter | "all") {
    setPhase(chapter === "all" ? "cpp" : chapter);
    setRequest(previous => ({ chapter, serial: previous.serial + 1 }));
  }
  const selected = phase === "ending" ? "rust" : phase;
  const Icon = icons[selected];
  return <section ref={root} className={styles.story} aria-label={footerStory.title}>
    {!preferences.hidden && <>
      <div className={styles.stage} data-animated={animated}>
        <div className={styles.dialogue}>
          <p aria-live="polite" aria-atomic="true">{phase === "ending" ? footerStory.ending : footerStory.chapters[phase].dialogue}</p>
          <div className={styles.language}><Icon aria-hidden="true" /><span>{footerStory.chapters[selected].label}</span></div>
        </div>
        <div className={styles.fallback} aria-hidden="true">
          <Image src="/images/journal/footer-ribbon/characters-v2.webp" alt="" fill sizes="(max-width: 768px) calc(100vw - 48px), 1120px" />
        </div>
        {animated && <div className={styles.cast} aria-hidden="true">
          <div data-makima className={styles.makima} style={{ backgroundImage: `url(${assets[0]})` }} />
          <div data-cat className={styles.cat}>
            <div data-cat-sprite className={styles.catSprite} style={{ backgroundImage: `url(${assets[1]})` }} />
          </div>
          <div data-crab className={styles.crab} style={{ backgroundImage: `url(${assets[2]})` }} />
        </div>}

      </div>
      <div className={styles.controls} role="group" aria-label="Choose a story chapter">
        {chapterIds.map(chapter => <button key={chapter} type="button" aria-pressed={phase === chapter || (phase === "ending" && chapter === "rust")} onClick={() => choose(chapter)}>{footerStory.chapters[chapter].label}</button>)}
        {canAnimate && <>
          <button type="button" onClick={() => choose("all")}>Replay story</button>
          <button type="button" aria-pressed={preferences.paused} onClick={preferences.togglePaused}>{preferences.paused ? "Resume" : "Pause"}</button>
        </>}
        <button type="button" onClick={preferences.toggleHidden}>Hide scene</button>
      </div>
    </>}
    {preferences.hidden && <div className={styles.controls}><button type="button" onClick={preferences.toggleHidden}>Show scene</button></div>}
  </section>;
}
