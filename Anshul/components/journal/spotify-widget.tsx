"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  SiC,
  SiCplusplus,
  SiGo,
  SiJavascript,
  SiPython,
  SiRust,
  SiSpotify,
  SiTypescript,
} from "react-icons/si";
import { VscFileCode, VscVscode } from "react-icons/vsc";
import styles from "./spotify-widget.module.css";

interface SpotifyStatus {
  isPlaying: boolean;
  title: string;
  artist: string;
  albumArt: string;
  trackUrl: string;
  updatedAt: string;
}

interface VSCodeStatus {
  isCoding: boolean;
  workspace: string;
  language: string;
  file?: string;
  startedAt?: string;
  lastHeartbeat: string;
}

interface PresencePayload {
  spotify?: SpotifyStatus;
  vscode?: VSCodeStatus;
}

function getApiBase(): string {
  const configured = process.env.NEXT_PUBLIC_LIVE_API_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;
  if (process.env.NODE_ENV === "development") return "http://127.0.0.1:8080";
  return "";
}

function LanguageIcon({ language }: { language?: string }) {
  const lang = (language || "").toLowerCase();
  if (lang === "go") return <SiGo size={22} color="#00ADD8" aria-hidden="true" />;
  if (lang === "cpp" || lang === "c++") return <SiCplusplus size={20} color="#00599C" aria-hidden="true" />;
  if (lang === "c") return <SiC size={20} color="#283593" aria-hidden="true" />;
  if (lang === "typescript" || lang === "typescriptreact")
    return <SiTypescript size={19} color="#3178C6" aria-hidden="true" />;
  if (lang === "javascript" || lang === "javascriptreact")
    return <SiJavascript size={19} color="#D4A615" aria-hidden="true" />;
  if (lang === "python") return <SiPython size={20} color="#3776AB" aria-hidden="true" />;
  if (lang === "rust") return <SiRust size={20} color="currentColor" aria-hidden="true" />;
  return <VscFileCode size={22} aria-hidden="true" />;
}

function formatElapsed(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${mins}:${pad(secs)}`;
}

export function SpotifyWidget() {
  const [track, setTrack] = useState<SpotifyStatus | null>(null);
  const [vscode, setVscode] = useState<VSCodeStatus | null>(null);
  const [codingSince, setCodingSince] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const base = getApiBase();
    if (!base) return;

    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let reconnectDelay = 5000;
    let source: EventSource | null = null;

    const applySnapshot = (payload: PresencePayload) => {
      if (cancelled) return;
      const sp = payload.spotify;
      if (sp && sp.title) {
        setTrack(sp);
      }
      if (payload.vscode) {
        const vc = payload.vscode;
        setVscode(vc);
        if (!vc.isCoding) {
          setCodingSince(null);
          setElapsed(0);
        } else {
          const parsedStart = vc.startedAt ? Date.parse(vc.startedAt) : NaN;
          const startMs = Number.isFinite(parsedStart) ? parsedStart : Date.now();
          setCodingSince((prev) => (Number.isFinite(parsedStart) ? startMs : (prev ?? startMs)));
          setElapsed(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
        }
      }
    };

    const fetchStatus = async () => {
      if (cancelled || document.hidden) return;
      try {
        const res = await fetch(`${base}/api/status`, { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as PresencePayload;
        applySnapshot(data);
      } catch {
        // Backend offline or unreachable; keep widget unobtrusive.
      }
    };

    const stopPollingFallback = () => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    const startPollingFallback = () => {
      if (pollTimer) return;
      void fetchStatus();
      pollTimer = setInterval(() => {
        void fetchStatus();
      }, 12000);
    };

    const connectSSE = () => {
      if (cancelled || source) return;
      try {
        const es = new EventSource(`${base}/api/stream`);
        source = es;

        es.onopen = () => {
          reconnectDelay = 5000;
          stopPollingFallback();
        };

        es.addEventListener("status", (event) => {
          reconnectDelay = 5000;
          stopPollingFallback();
          try {
            const data = JSON.parse((event as MessageEvent<string>).data) as PresencePayload;
            applySnapshot(data);
          } catch {
            // Ignore malformed event payloads.
          }
        });

        es.onerror = () => {
          es.close();
          if (source === es) source = null;
          startPollingFallback();
          if (!cancelled && !reconnectTimer) {
            const delay = reconnectDelay;
            reconnectDelay = Math.min(reconnectDelay * 2, 30000);
            reconnectTimer = setTimeout(() => {
              reconnectTimer = null;
              if (!document.hidden) connectSSE();
            }, delay);
          }
        };
      } catch {
        startPollingFallback();
      }
    };

    const handleResume = () => {
      if (document.hidden) return;
      void fetchStatus();
      if (!source) {
        if (reconnectTimer) {
          clearTimeout(reconnectTimer);
          reconnectTimer = null;
        }
        reconnectDelay = 5000;
        connectSSE();
      }
    };

    void fetchStatus();
    connectSSE();
    document.addEventListener("visibilitychange", handleResume);
    window.addEventListener("focus", handleResume);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", handleResume);
      window.removeEventListener("focus", handleResume);
      source?.close();
      source = null;
      stopPollingFallback();
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, []);

  // Tick elapsed coding time once per second while VS Code is active.
  useEffect(() => {
    if (!codingSince) return;
    const id = setInterval(() => {
      setElapsed(Math.max(0, Math.floor((Date.now() - codingSince) / 1000)));
    }, 1000);
    return () => clearInterval(id);
  }, [codingSince]);

  const hasTrack = Boolean(track && track.title);
  const isCoding = Boolean(vscode?.isCoding);

  const spotifyContent = (
    <>
      <div className={styles.artWrap}>
        {hasTrack && track?.albumArt ? (
          <Image
            src={track.albumArt}
            alt={track.title}
            width={40}
            height={40}
            className={styles.art}
          />
        ) : (
          <span className={styles.artFallback} aria-hidden="true">
            <SiSpotify size={18} />
          </span>
        )}
      </div>

      <div className={styles.meta}>
        <div className={styles.statusRow}>
          <SiSpotify size={11} className={styles.spotifyIcon} aria-hidden="true" />
          {hasTrack && track?.isPlaying ? (
            <>
              <span className={styles.eq} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className={styles.statusLabel}>Listening now</span>
            </>
          ) : (
            <span className={styles.statusLabel}>{hasTrack ? "Last played" : "Spotify"}</span>
          )}
        </div>
        <span className={styles.title}>{hasTrack ? track?.title : "Not playing"}</span>
        <span className={styles.artist}>{hasTrack && track?.artist ? track.artist : "Idle"}</span>
      </div>
    </>
  );

  return (
    <aside className={styles.corner} aria-label="Live presence status">
      {hasTrack && track?.trackUrl ? (
        <a
          href={track.trackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`glass-card ${styles.card}`}
        >
          {spotifyContent}
        </a>
      ) : (
        <div className={`glass-card ${styles.card}`}>{spotifyContent}</div>
      )}

      {/* Discord-style Visual Studio Code Rich Presence card */}
      <div className={`glass-card ${styles.vscodeCard}`}>
        <div className={styles.vscodeIconTile}>
          <LanguageIcon language={isCoding ? vscode?.language : undefined} />
          <span className={styles.vscodeBadge} aria-hidden="true">
            <VscVscode size={13} />
          </span>
        </div>

        <div className={styles.meta}>
          <span className={styles.title}>Visual Studio Code</span>
          <span className={styles.artist}>
            {isCoding
              ? vscode?.file
                ? `Editing ${vscode.file}`
                : `Coding ${vscode?.language || "code"}`
              : "Coffee break"}
          </span>
          {isCoding ? (
            <>
              <span className={styles.artist}>Workspace: {vscode?.workspace || "VS Code"}</span>
              <span className={styles.timerRow}>
                <span className={styles.pulseDot} aria-hidden="true" />
                <span>{formatElapsed(elapsed)}</span>
              </span>
            </>
          ) : (
            <span className={styles.timerRowIdle}>
              <span className={styles.idleDot} aria-hidden="true" />
              <span>AFK · Recharging</span>
            </span>
          )}
        </div>
      </div>
    </aside>
  );
}
