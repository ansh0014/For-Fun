"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SiGo } from "react-icons/si";
import { bookIntroConfig as copy } from "@/config/book-intro";
import { useCatPreferences } from "@/components/journal/cat-preferences";
import { IntroFlipClock } from "./intro-flip-clock";
import styles from "./mobile.module.css";

export default function MobileIntro({ onSelect, reduced }: { onSelect: (target: string) => void; reduced: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const letter = useRef<HTMLElement>(null);
  const opening = useRef<gsap.core.Timeline | null>(null);
  const catTimeline = useRef<gsap.core.Timeline | null>(null);
  const pausedRef = useRef(false);
  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");
  const { hidden, paused, toggleHidden, togglePaused } = useCatPreferences();

  useEffect(() => () => { opening.current?.kill(); }, []);

  useEffect(() => {
    pausedRef.current = paused;
    catTimeline.current?.paused(paused || document.hidden);
  }, [paused]);

  useEffect(() => {
    if (hidden || reduced) return;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ repeat: -1, repeatDelay: 3 });
      catTimeline.current = timeline;
      timeline.to("[data-pose='sleep']", { opacity: 0, duration: .8 }, 5)
        .to("[data-pose='wake']", { opacity: 1, duration: .8 }, 5)
        .to("[data-pose='wake']", { opacity: 0, duration: .8 }, 8)
        .to("[data-pose='play']", { opacity: 1, duration: .8 }, 8)
        .to("[data-toy]", { rotation: 12, y: -5, duration: .8, yoyo: true, repeat: 3, ease: "sine.inOut" }, 9)
        .to("[data-pose='play']", { opacity: 0, duration: 1 }, 13)
        .to("[data-pose='sleep']", { opacity: 1, duration: 1 }, 13);
      const sync = () => timeline.paused(pausedRef.current || document.hidden);
      sync();
      document.addEventListener("visibilitychange", sync);
      return () => document.removeEventListener("visibilitychange", sync);
    }, root);
    return () => { context.revert(); catTimeline.current = null; };
  }, [hidden, reduced]);

  const open = () => {
    if (phase !== "closed") return;
    if (reduced) { setPhase("open"); return; }
    setPhase("opening");
    const element = root.current!;
    opening.current = gsap.timeline({ onComplete: () => setPhase("open") })
      .to(element.querySelectorAll("[data-cover-copy]"), { opacity: 0, duration: .25 }, 0)
      .to(element.querySelector("[data-flap]"), { rotateX: -175, duration: .8, ease: "power2.inOut" }, .15)
      .to(element.querySelector("[data-insert]"), { yPercent: -55, duration: .85, ease: "power2.inOut" }, .65)
      .to(element.querySelector("[data-envelope]"), { opacity: 0, y: 18, duration: .35 }, 1.5);
  };

  useEffect(() => { if (phase === "open") letter.current?.focus({ preventScroll: true }); }, [phase]);

  return (
    <div ref={root} className={styles.mobile}>
      <main className={styles.content}>
        {phase !== "open" ? <>
          <h1 className={styles.title} data-cover-copy>{copy.title}</h1>
          <p className={styles.subtitle} data-cover-copy>{copy.subtitle}</p>
          <div className={styles.envelope} data-envelope aria-hidden="true">
            <div className={styles.insert} data-insert><span>A letter for you</span></div>
            <div className={styles.pocket} />
            <div className={styles.flap} data-flap />
            <span className={styles.monogram}>A.J.</span>
          </div>
          <button className={styles.open} onClick={open} disabled={phase === "opening"}>
            {phase === "opening" ? "Opening your letter…" : "Open my letter"}
          </button>
        </> : <article ref={letter} tabIndex={-1} className={styles.letter}>
          <p className={styles.kicker}>A note from A.J.</p>
          <h1>{copy.greeting}</h1>
          <p>{copy.introduction}</p>
          <nav aria-label="Chapter catalogue">
            {copy.chapters.map((chapter, index) => <button key={chapter.target} onClick={() => onSelect(chapter.target)}>
              <small>0{index + 1}</small><span>{chapter.title}</span><span aria-hidden="true">↗</span>
            </button>)}
          </nav>
        </article>}
      </main>
      <footer className={styles.bottom}>
        <div className={styles.companion}>
          {!hidden && <div className={styles.catArea} aria-hidden="true">
            <span className={styles.pose} data-pose="sleep" />
            <span className={styles.pose} data-pose="wake" />
            <span className={styles.pose} data-pose="play" />
            <span className={styles.toy} data-toy><SiGo size={28} /></span>
          </div>}
          <div className={styles.controls}>
            {!hidden && !reduced && <button onClick={togglePaused}>{paused ? "Resume cat" : "Pause cat"}</button>}
            <button onClick={toggleHidden}>{hidden ? "Show cat" : "Hide cat"}</button>
          </div>
        </div>
        <div className={styles.clock}><IntroFlipClock /></div>
      </footer>
    </div>
  );
}
