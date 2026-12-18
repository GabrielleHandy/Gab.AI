import { useEffect, useState } from "react";
import { playWakeChime, unlockAudio } from "../utils/sounds";

interface BootScreenProps {
  onComplete: (apiOnline: boolean) => void;
}

const BOOT_LINES = [
  "BIOS v9.9 // CYBER-CHROME KERNEL INIT...",
  "MOUNTING RAG VECTOR INDEX [9 CHUNKS OK]",
  "CALIBRATING GAB.AI HOLOGRAM PROJECTION...",
  "WELCOME TO GAB.OS — READY.",
];

/**
 * TODO (React Lesson 1):
 * Build an animated 90s/Cyber-Chrome boot sequence using `useState` + `useEffect`!
 *
 * Requirements:
 * 1. Keep track of `visibleCount` (how many lines of `BOOT_LINES` are shown) starting at 1.
 * 2. In a `useEffect`, use `setInterval` (e.g., every 650ms) to increment `visibleCount`
 *    until all lines are shown, then call `onComplete()` after a short pause (or immediately).
 * 3. ALWAYS return a cleanup function (`() => clearInterval(timer)`) so React StrictMode
 *    doesn't leak duplicate intervals!
 * 4. Render:
 *    - `<div className="boot-screen">`
 *    - `<h1 className="boot-logo">GAB.OS</h1>`
 *    - `<div className="boot-terminal">` mapping `BOOT_LINES.slice(0, visibleCount)` into `<p>` tags
 *    - `<button className="boot-skip" onClick={onComplete}>Skip Boot →</button>`
 */
export function BootScreen({ onComplete }: BootScreenProps) {
  const [lineIndex, setLineIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [backendReady, setBackendReady] = useState(false);
  const [apiOnline, setApiOnline] = useState(false);

  const finishBoot = (onlineOverride?: boolean) => {
    if (isExiting) return;
    setProgress(100);
    playWakeChime();
    setIsExiting(true);
    const finalOnline = onlineOverride ?? apiOnline;
    setTimeout(() => onComplete(finalOnline), 250);
  };

  // Real backend health check: boot finishes fast when warm, or holds at 92% while Render wakes!
  useEffect(() => {
    const apiBase = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ?? "";
    let cancelled = false;
    const safetyTimeout = window.setTimeout(() => {
      if (!cancelled) {
        setApiOnline(false);
        setBackendReady(true);
      }
    }, 35000);

    fetch(`${apiBase}/api/health`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { ok?: boolean };
        if (!cancelled) {
          setApiOnline(Boolean(data?.ok));
          setBackendReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setApiOnline(false);
          setBackendReady(true);
        }
      });

    return () => {
      cancelled = true;
      clearTimeout(safetyTimeout);
    };
  }, []);

  useEffect(() => {
    if (lineIndex >= BOOT_LINES.length) {
      if (backendReady) {
        finishBoot();
      }
      return;
    }
    const currentLine = BOOT_LINES[lineIndex];

    // Faster, punchy typing (~22ms per letter)
    if (charCount < currentLine.length) {
      const timer = setTimeout(() => {
        setCharCount((c) => c + 1);
      }, 22);
      return () => clearTimeout(timer);
    }

    const pause = setTimeout(() => {
      setLineIndex((i) => i + 1);
      setCharCount(0);
    }, 450);
    return () => clearTimeout(pause);
  }, [lineIndex, charCount, backendReady]);

  useEffect(() => {
    const cap = backendReady
      ? Math.min(100, (lineIndex + 1) * 25)
      : Math.min(92, (lineIndex + 1) * 23);
    const timer = setInterval(() => {
      const jump = Math.floor(Math.random() * 8) + 3;
      setProgress((prev) => Math.min(cap, prev + jump));
    }, 240);
    return () => clearInterval(timer);
  }, [lineIndex, backendReady]);

  const waitingOnColdStart = lineIndex >= BOOT_LINES.length && !backendReady;
  const activeText = waitingOnColdStart
    ? "WAKING GAB.AI NEURAL CORE (COLD START)..."
    : BOOT_LINES[lineIndex]?.slice(0, charCount);

  return (
    <div className={`boot-screen ${isExiting ? "boot-exiting" : ""}`} onClick={unlockAudio}>
      <div className="boot-hud">
        <span>♥ ♥ ♥ UNLIMITED</span>
        <span>GAB.OS v3.2 // [🔋 100%]</span>
      </div>

      <img src="./gab-os-logo.jpg" alt="GAB.OS" className="boot-logo-img" />
      <div className="boot-terminal">
        <div className="boot-progress-wrap">
          <div className="boot-progress-label">
            <span key={waitingOnColdStart ? "cold" : lineIndex} className="boot-glitch">
              {activeText}
              <span className="boot-cursor">█</span>
            </span>
            <span>{progress}%</span>
          </div>
          <div className="boot-progress-track">
            <div className="boot-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <button className="boot-skip" onClick={() => finishBoot()}>
        SKIP BOOT →
      </button>
      <div className="boot-grid" />
    </div>
  );
}
