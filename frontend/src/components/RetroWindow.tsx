import { useState, type ReactNode } from "react";

interface RetroWindowProps {
  title: string;
  isActive: boolean;
  /** Position index so stacked windows cascade nicely (e.g. offset = index * 28). */
  stackIndex: number;
  onFocus: () => void;
  onClose: () => void;
  children: ReactNode;
  initialX?: number
}

/**
 * TODO (React Lesson 2B — Part 2):
 * Render a frosted-glass Cyber-Chrome window using `styles.css`:
 *   - Outer `<section>` with:
 *       className={`retro-window ${isActive ? "active" : ""}`}
 *       style={{ top: 20 + stackIndex * 28, left: 24 + stackIndex * 28, zIndex: 10 + stackIndex }}
 *       onMouseDown={onFocus}
 *   - `<header className="window-titlebar">` containing:
 *       - `<span>{title}</span>`
 *       - Close `<button className="window-close">` whose `onClick` calls
 *         `e.stopPropagation()` BEFORE `onClose()` (why? so clicking X doesn't also trigger `onFocus`!)
 *   - `<div className="window-body">{children}</div>`
 */
export function RetroWindow({
  title,
  isActive,
  stackIndex,
  onFocus,
  onClose,
  children,
  initialX
}: RetroWindowProps) {
  const [pos, setPos] = useState({
  x: initialX ?? 24 + stackIndex * 28,
  y: 20 + stackIndex * 28,
});
function handleDragStart(e: React.MouseEvent) {
  onFocus();
  const offsetX = e.clientX - pos.x;
  const offsetY = e.clientY - pos.y;

  const onMove = (ev: MouseEvent) => {
    setPos({ x: ev.clientX - offsetX, y: Math.max(0, ev.clientY - offsetY) });
  };
  const onUp = () => {
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup", onUp);
  };

  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
}
  return <section className={`retro-window ${isActive ? "active" : ""}`} style={{ top: pos.y, left: pos.x, zIndex: 10 + stackIndex }}
       onMouseDown={onFocus}>
        <header className="window-titlebar" onMouseDown={handleDragStart}>
          <span>{title}</span>
          <button className="window-close" onClick={(e)=>{e.stopPropagation(); onClose()}}>X</button>
        </header>
        <div className="window-body">{children}</div>
  </section>;
}
