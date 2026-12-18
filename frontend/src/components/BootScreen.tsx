import { useEffect, useState } from "react";
import { playWakeChime, unlockAudio } from "../utils/sounds";

interface BootScreenProps {
  onComplete: () => void;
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

  // Silently wake hosted Render backend while boot animation plays
  useEffect(() => {
    const apiBase = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ?? "";
    void fetch(`${apiBase}/api/health`).catch(() => {});
  }, []);

  const finishBoot = () => {
  if (isExiting) return;
  playWakeChime()
  setIsExiting(true);
  setTimeout(onComplete, 200);
};
  useEffect(() => {
  if (lineIndex >= BOOT_LINES.length) {
    finishBoot();
    return;
  }
  const currentLine = BOOT_LINES[lineIndex];

  // Still typing this line → reveal 1 more character every 35ms
  if (charCount < currentLine.length) {
    const timer = setTimeout(() => {
      setCharCount((c) => c + 1);
    }, 35);
    return () => clearTimeout(timer);
  }

  // Line finished! Pause 650ms so the user can read it, then jump to next line
  const pause = setTimeout(() => {
    setLineIndex((i) => i + 1);
    setCharCount(0);
  }, 1150);
  return () => clearTimeout(pause);
}, [lineIndex, charCount, finishBoot]);

useEffect(() => {
  const maxForLine = Math.min(100, (lineIndex + 1) * 25);
  const timer = setInterval(() => {
    const jump = Math.floor(Math.random() * 7) + 2;
    setProgress((prev) => Math.min(maxForLine, prev + jump));
  }, 350);
  return () => clearInterval(timer);
}, [lineIndex]);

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
    <span key={lineIndex} className="boot-glitch">
      {BOOT_LINES[lineIndex]?.slice(0, charCount)}
      <span className="boot-cursor">█</span>
    </span>
    <span>{progress}%</span>
  </div>
  <div className="boot-progress-track">
    <div className="boot-progress-fill" style={{ width: `${progress}%` }} />
  </div>
  </div>
 
        
      </div>
      
      <button className="boot-skip" onClick={finishBoot}>
        Skip Boot →
      </button>
      <div className="boot-grid" />
    </div>
  );
}
