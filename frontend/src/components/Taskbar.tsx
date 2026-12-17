import { useEffect, useState } from "react";
import { DESKTOP_APPS, type WindowId } from "../types/os";

interface TaskbarProps {
  openWindows: WindowId[];
  activeWindow: WindowId | null;
  onStartClick: () => void;
  onSelectWindow: (id: WindowId) => void;
}

/**
 * TODO (React Lesson 2B — Part 3):
 * Render the bottom Cyber-Chrome taskbar:
 *   1. Keep a `time` state (`new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })`)
 *      updated every 30_000ms inside a `useEffect` (with `clearInterval` cleanup!).
 *   2. Render `<footer className="taskbar">` containing:
 *      - `<button className="taskbar-start" onClick={onStartClick}>✦ GAB.OS</button>`
 *      - `<div className="taskbar-tabs">` mapping `openWindows` into `<button className={`taskbar-tab ${id === activeWindow ? "active" : ""}`}>`
 *        (Tip: look up each window's label via `DESKTOP_APPS.find((a) => a.id === id)?.label ?? id`)
 *      - `<span className="taskbar-clock">{time}</span>`
 */
export function Taskbar({
  openWindows,
  activeWindow,
  onStartClick,
  onSelectWindow,
}: TaskbarProps) {
  const [time, setTime] = useState(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));

  useEffect(() => {
    const clock = setInterval(() => {
      setTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    }, 30000);
    return () => clearInterval(clock);
  }, []);

  return <footer className="taskbar">
    <button className="taskbar-start" onClick={onStartClick}>✦ GAB.OS</button>
    <div className="taskbar-tabs">
      {openWindows.map((id) => {
        const app = DESKTOP_APPS.find((w) => w.id === id);
        return (
          <button
            key={id}
            title={app?.label ?? id}
            className={`taskbar-tab ${id === activeWindow ? "active" : ""}`}
            onClick={() => onSelectWindow(id)}
          >
            {app && <img src={app.icon} alt={app.label} className="taskbar-tab-icon" />}
          </button>
        );
      })}


    </div>

    <span className="taskbar-clock">{time}</span>
  </footer>
}
