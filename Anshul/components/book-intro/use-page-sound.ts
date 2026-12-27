"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";

const KEY = "journal-page-sound";
const EVENT = "journal-page-sound-change";
function getEnabled() { try { return localStorage.getItem(KEY) === "on"; } catch { return false; } }
function subscribe(notify: () => void) {
  window.addEventListener("storage", notify); window.addEventListener(EVENT, notify);
  return () => { window.removeEventListener("storage", notify); window.removeEventListener(EVENT, notify); };
}

/** Opt-in, gesture-unlocked audio. Never schedules a sound from a state effect. */
export function usePageSound(active: boolean) {
  const enabled = useSyncExternalStore(subscribe, getEnabled, () => false);
  const context = useRef<AudioContext | null>(null);
  const buffer = useRef<AudioBuffer | null>(null);
  const source = useRef<AudioBufferSourceNode | null>(null);
  const loading = useRef<Promise<void> | null>(null);
  const controller = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    try { source.current?.stop(); } catch { /* Already ended. */ }
    source.current?.disconnect(); source.current = null;
  }, []);

  const prepare = useCallback(() => {
    if (!getEnabled()) return;
    try {
      const audio = context.current ?? new AudioContext(); context.current = audio;
      void audio.resume().catch(() => {});
      if (buffer.current || loading.current) return;
      const request = new AbortController(); controller.current = request;
      loading.current = fetch("/audio/page-turn.wav", { signal: request.signal })
        .then(response => { if (!response.ok) throw new Error("Audio unavailable"); return response.arrayBuffer(); })
        .then(bytes => audio.decodeAudioData(bytes))
        .then(decoded => { if (context.current === audio) buffer.current = decoded; })
        .catch(() => { /* Sound never blocks navigation. */ })
        .finally(() => { if (controller.current === request) loading.current = null; });
    } catch { /* Browsers without Web Audio remain silent. */ }
  }, []);

  const play = useCallback(() => {
    const audio = context.current;
    if (!getEnabled() || document.hidden || !audio || audio.state !== "running" || !buffer.current) return;
    stop();
    const next = audio.createBufferSource(), gain = audio.createGain();
    next.buffer = buffer.current; gain.gain.value = .24;
    next.connect(gain); gain.connect(audio.destination); source.current = next;
    next.onended = () => { next.disconnect(); gain.disconnect(); if (source.current === next) source.current = null; };
    next.start();
  }, [stop]);

  useEffect(() => {
    if (!enabled) stop();
    const onHidden = () => { if (document.hidden) stop(); };
    document.addEventListener("visibilitychange", onHidden);
    return () => document.removeEventListener("visibilitychange", onHidden);
  }, [enabled, stop]);

  useEffect(() => {
    if (!active) return;
    return () => {
      stop(); controller.current?.abort(); controller.current = null; loading.current = null; buffer.current = null;
      const audio = context.current; context.current = null;
      void audio?.close().catch(() => {});
    };
  }, [active, stop]);

  const toggle = () => {
    const next = !enabled;
    try { localStorage.setItem(KEY, next ? "on" : "off"); } catch { return; }
    window.dispatchEvent(new Event(EVENT));
    if (next) prepare(); else stop();
  };
  return { enabled, toggle, prepare, play, stop };
}
