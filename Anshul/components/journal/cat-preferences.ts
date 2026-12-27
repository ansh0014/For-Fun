"use client";

import { useSyncExternalStore } from "react";
const KEY = "journal-cat-preferences", EVENT = "journal-cat-change";
let memory = "running";
const get = () => { try { return localStorage.getItem(KEY) ?? memory; } catch { return memory; } };
const subscribe = (notify: () => void) => {
  window.addEventListener(EVENT, notify); window.addEventListener("storage", notify);
  return () => { window.removeEventListener(EVENT, notify); window.removeEventListener("storage", notify); };
};
function set(value: string) { memory = value; try { localStorage.setItem(KEY, value); } catch {} window.dispatchEvent(new Event(EVENT)); }
const subscribeMotion = (notify: () => void) => {
  const query = matchMedia("(prefers-reduced-motion: reduce)"); query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
export function useCatPreferences() {
  const mode = useSyncExternalStore(subscribe, get, () => "running");
  const reduced = useSyncExternalStore(subscribeMotion, () => matchMedia("(prefers-reduced-motion: reduce)").matches, () => true);
  return { hidden: mode === "hidden", paused: mode === "paused", reduced,
    toggleHidden: () => set(mode === "hidden" ? "running" : "hidden"),
    togglePaused: () => set(mode === "paused" ? "running" : "paused") };
}
