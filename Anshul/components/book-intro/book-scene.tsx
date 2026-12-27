"use client";

import { useEffect, useRef } from "react";
import { createBookRenderer, type BookRenderer, type HitRegion } from "./book-renderer";
import styles from "./book-intro.module.css";

export default function BookScene({ onReady, onLayout, onError, onOpen }: {
  onReady: (api: BookRenderer) => void;
  onLayout: (regions: HitRegion[]) => void;
  onError: () => void;
  onOpen: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let cancelled = false;
    let api: BookRenderer | undefined;
    const element = canvas.current!;
    element.addEventListener("book-render-error", onError);
    void document.fonts.ready.then(() => {
      if (cancelled) return;
      try { api = createBookRenderer(element, onLayout); onReady(api); }
      catch { api?.dispose(); onError(); }
    });
    return () => { cancelled = true; element.removeEventListener("book-render-error", onError); api?.dispose(); };
  }, [onReady, onLayout, onError]);
  return <canvas ref={canvas} className={styles.canvas} aria-hidden="true" onClick={onOpen} />;
}
