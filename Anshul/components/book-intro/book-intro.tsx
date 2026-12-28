"use client";

import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
  type ReactNode,
} from "react";
import { bookIntroConfig as copy } from "@/config/book-intro";
import { journalConfig } from "@/config/journal";
import { SeasonalTheme } from "@/components/journal/seasonal-theme";
import { IntroFlipClock } from "./intro-flip-clock";
import { IntroRoamingCat } from "./intro-roaming-cat";
import type { BookRenderer, HitRegion } from "./book-renderer";
import styles from "./book-intro.module.css";

const BookScene = dynamic(() => import("./book-scene"), { ssr: false });
const MobileIntro = dynamic(() => import("./mobile"), { ssr: false });
const subscribeHydration = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;
const hashSnapshot = () => Boolean(window.location.hash);
const motionSnapshot = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const subscribeMotion = (callback: () => void) => {
  const query = matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
};
const mobileSnapshot = () => matchMedia("(max-width: 600px)").matches;
const subscribeMobile = (callback: () => void) => {
  const query = matchMedia("(max-width: 600px)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
};

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

type Phase = "loading" | "closed" | "opening" | "open" | "turning" | "leaving";

export function BookIntro() {
  const mounted = useSyncExternalStore(subscribeHydration, clientSnapshot, serverSnapshot);
  const hasHash = useSyncExternalStore(subscribeHydration, hashSnapshot, serverSnapshot);
  const reduced = useSyncExternalStore(subscribeMotion, motionSnapshot, serverSnapshot);
  const isMobile = useSyncExternalStore(subscribeMobile, mobileSnapshot, serverSnapshot);
  const [requested, setRequested] = useState<boolean | null>(null);
  const active = mounted && (requested ?? !hasHash);
  const [phase, setPhase] = useState<Phase>("loading");
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState(0);
  const [regions, setRegions] = useState<HitRegion[]>([]);
  const [minLoadDone, setMinLoadDone] = useState(false);
  const [loaderUnmounted, setLoaderUnmounted] = useState(false);
  const api = useRef<BookRenderer | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const reader = useRef<HTMLElement>(null);
  const pageTurnAudio = useRef<HTMLAudioElement | null>(null);
  const swipeStartX = useRef<number | null>(null);
  const destination = useRef<string | undefined>(undefined);
  const exitAnimation = useRef<Animation | null>(null);
  const session = useRef(0);

  // Use the lighter, snappy HTML journal transition on mobile or when reduced motion / WebGL fallback applies.
  const fallbackMode = reduced || isMobile || failed;

  const playPageTurnSound = useCallback(() => {
    if (!pageTurnAudio.current) {
      const audio = new Audio("/audio/page-turn.wav");
      audio.volume = 0.55;
      pageTurnAudio.current = audio;
    }
    const audio = pageTurnAudio.current;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }, []);

  const handleReady = useCallback((renderer: BookRenderer) => {
    api.current = renderer;
    setPhase("closed");
  }, []);
  const handleError = useCallback(() => {
    api.current = null;
    setFailed(true);
    setPhase("closed");
  }, []);

  // Hold the running-cat preloader briefly (~1.4s) while WebGL & textures settle.
  const sceneReady = phase !== "loading" || fallbackMode;
  const loaderReady = reduced || (sceneReady && minLoadDone);

  useEffect(() => {
    if (!active || reduced) return;
    const timer = window.setTimeout(() => setMinLoadDone(true), 1400);
    return () => window.clearTimeout(timer);
  }, [active, reduced]);

  useEffect(() => {
    if (!active || !loaderReady) return;
    const timer = window.setTimeout(() => setLoaderUnmounted(true), reduced ? 0 : 440);
    return () => window.clearTimeout(timer);
  }, [active, loaderReady, reduced]);

  useEffect(() => {
    if (!active) {
      delete document.documentElement.dataset.bookIntro;
      return;
    }
    const element = dialog.current!;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    const generation = ++session.current;
    document.body.style.overflow = "hidden";
    element.showModal();
    delete document.documentElement.dataset.bookIntro;
    return () => {
      session.current = generation + 1;
      exitAnimation.current?.cancel();
      pageTurnAudio.current?.pause();
      api.current = null;
      element.close();
      document.body.style.overflow = overflow;
      const target = destination.current;
      const section = target ? document.getElementById(target) : null;
      if (section) {
        section.scrollIntoView({ behavior: "instant", block: "start" });
        const oldTabIndex = section.getAttribute("tabindex");
        section.tabIndex = -1;
        section.focus({ preventScroll: true });
        if (oldTabIndex === null) section.removeAttribute("tabindex");
        else section.setAttribute("tabindex", oldTabIndex);
      } else if (previous?.isConnected && previous !== document.body) previous.focus();
      else document.querySelector<HTMLButtonElement>("[data-book-replay]")?.focus();
      destination.current = undefined;
    };
  }, [active]);

  useEffect(() => {
    if (phase === "open") reader.current?.focus({ preventScroll: true });
  }, [phase]);

  const finish = useCallback(
    (target?: string) => {
      destination.current = target;
      setPhase("leaving");
      const section = target ? document.getElementById(target) : null;
      section?.scrollIntoView({ behavior: "instant", block: "start" });
      if (reduced || !dialog.current) {
        setRequested(false);
        return;
      }
      const currentSession = ++session.current;
      exitAnimation.current?.cancel();
      const fade = dialog.current.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 420,
        easing: "cubic-bezier(.22,1,.36,1)",
        fill: "forwards",
      });
      exitAnimation.current = fade;
      fade.onfinish = () => {
        if (session.current === currentSession) setRequested(false);
      };
    },
    [reduced],
  );

  const open = useCallback(() => {
    if (phase !== "closed" && !(fallbackMode && phase === "loading")) return;
    if (fallbackMode) {
      setPhase("open");
      return;
    }
    setPhase("opening");
    const currentSession = session.current;
    api.current?.open(() => {
      if (session.current === currentSession) setPhase("open");
    });
  }, [phase, fallbackMode]);

  const turn = useCallback(
    (next: number, target?: string) => {
      if (phase !== "open") return;
      playPageTurnSound();
      if (fallbackMode) {
        if (target) finish(target);
        else setPage(next);
        return;
      }
      setPhase("turning");
      const currentSession = session.current;
      api.current?.turn(next, () => {
        if (session.current !== currentSession) return;
        if (target) finish(target);
        else {
          setPage(next);
          setPhase("open");
        }
      });
    },
    [phase, fallbackMode, finish, playPageTurnSound],
  );

  const handleStagePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (phase !== "open") return;
    swipeStartX.current = event.clientX;
  };

  const handleStagePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (phase !== "open" || swipeStartX.current === null) return;
    const deltaX = event.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(deltaX) < 48) return;
    if (deltaX < 0) {
      turn((page + 1) % 6);
    } else if (page > 0) {
      turn(page - 1);
    }
  };

  const chapter = copy.chapters[Math.max(0, page - 1)];
  const catalogue = (
    <nav aria-label="Chapter catalogue">
      {copy.chapters.map((item, index) => (
        <button key={item.target} onClick={() => turn(index + 1, item.target)}>
          <small>0{index + 1}</small>
          <span>{item.title}</span>
          <span aria-hidden>↗</span>
        </button>
      ))}
    </nav>
  );
  const fallback = (
    <div className={styles.fallback} data-phase={phase}>
      <h1>{phase === "open" ? (page ? chapter.title : copy.greeting) : copy.title}</h1>
      <p>{phase === "open" ? (page ? chapter.description : copy.introduction) : copy.subtitle}</p>
      {phase === "open" && catalogue}
      <p className={styles.signature}>{copy.initials}</p>
    </div>
  );

  return (
    <>
      {mounted && !active && !isMobile && (
        <button
          data-book-replay
          className={styles.replay}
          onClick={() => {
            setPhase("loading");
            setFailed(false);
            setPage(0);
            setRegions([]);
            setMinLoadDone(false);
            setLoaderUnmounted(false);
            setRequested(true);
          }}
        >
          ↺ Replay intro
        </button>
      )}
      {active &&
        createPortal(
          <dialog
            ref={dialog}
            className={styles.dialog}
            aria-label="My coding journey"
            onCancel={(event) => {
              event.preventDefault();
              finish();
            }}
          >
            {!isMobile && <SeasonalTheme showSwitcher />}
            <header className={styles.header}>
              <span>{copy.initials}</span>
              <div className={styles.headerActions}>
                {!isMobile && <IntroFlipClock />}
                <button type="button" onClick={() => finish()}>
                  Skip intro <span aria-hidden>↗</span>
                </button>
              </div>
            </header>
            {isMobile ? <MobileIntro onSelect={finish} reduced={reduced} /> : <>
            <div
              className={styles.stage}
              onPointerDown={handleStagePointerDown}
              onPointerUp={handleStagePointerUp}
            >
              {fallbackMode ? (
                fallback
              ) : (
                <SceneBoundary fallback={fallback}>
                  <BookScene onReady={handleReady} onLayout={setRegions} onError={handleError} onOpen={open} />
                </SceneBoundary>
              )}
              {!loaderUnmounted && (
                <div
                  className={styles.loaderOverlay}
                  data-ready={loaderReady ? "true" : "false"}
                  role="status"
                  aria-live="polite"
                >
                  <div className={styles.loaderTrack} aria-hidden="true">
                    <span
                      className={styles.loaderCat}
                      style={{ backgroundImage: `url(${journalConfig.sprites})` }}
                    />
                    <span className={styles.loaderBar} />
                  </div>
                  <p className={styles.loaderLabel}>Preparing your journal…</p>
                </div>
              )}
              {phase === "open" && !fallbackMode && (
                <>
                  <article ref={reader} tabIndex={-1} className={styles.srOnly}>
                    <h1>{page ? chapter.title : copy.greeting}</h1>
                    <p>{page ? chapter.description : copy.introduction}</p>
                    <p>{copy.subtitle}</p>
                  </article>
                  <nav className={styles.hitRegions} aria-label="Chapter catalogue">
                    {copy.chapters.map((item, index) => (
                      <button
                        key={item.target}
                        style={regions[index]}
                        onClick={() => turn(index + 1, item.target)}
                      >
                        {item.title}
                      </button>
                    ))}
                  </nav>
                  <article className={styles.mobileReader}>
                    <h1>{page ? chapter.title : copy.greeting}</h1>
                    <p>{page ? chapter.description : copy.introduction}</p>
                    {catalogue}
                  </article>
                </>
              )}
              {!isMobile && loaderReady && <IntroRoamingCat />}
            </div>
            <footer className={styles.footer}>
              {(phase === "closed" || (fallbackMode && phase === "loading")) && (
                <button className={styles.openButton} onClick={open}>
                  Open the journal <span aria-hidden>↗</span>
                </button>
              )}
              {phase === "open" && (
                <div className={styles.pageControls}>
                  <button disabled={page === 0} onClick={() => turn(page - 1)}>
                    ← Previous
                  </button>
                  <span>{String(page + 1).padStart(2, "0")} / 06</span>
                  <button onClick={() => turn((page + 1) % 6)}>Turn page →</button>
                </div>
              )}
              {phase === "open" && page > 0 && (
                <button className={styles.explore} onClick={() => turn(page, chapter.target)}>
                  Explore {chapter.title} ↗
                </button>
              )}
              <span className={styles.status} role="status">
                {phase === "opening" ? "Opening your journal" : phase === "turning" ? "Turning the page" : ""}
              </span>
            </footer>
            </>}
          </dialog>,
          document.body,
        )}
    </>
  );
}
