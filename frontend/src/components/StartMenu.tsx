import { DESKTOP_APPS, type WindowId } from "../types/os";

interface StartMenuProps {
  onOpenApp: (id: WindowId) => void;
  onReboot: () => void;
}

/**
 * TODO (Quick Win — Start Menu!):
 * Render the Cyber-Chrome Start Menu popup:
 *   - `<aside className="start-menu">`
 *   - `<div className="start-menu-banner">` with `<img src="/gab-os-logo.jpg" alt="GAB.OS" className="start-menu-logo" />`
 *   - `<div className="start-menu-list">` mapping `DESKTOP_APPS` into `.start-menu-item` buttons
 *     (each showing `<img src={app.icon} alt="" className="taskbar-tab-icon" />` + `<span>{app.label}</span>`
 *      and calling `onOpenApp(app.id)` onClick!)
 *   - `<div className="start-menu-footer">` with `<button className="start-menu-reboot" onClick={onReboot}>↻ REBOOT GAB.OS</button>`
 */
export function StartMenu({ onOpenApp, onReboot }: StartMenuProps) {

  return <aside className="start-menu">
    <div className="start-menu-banner">
      <img src="./gab-os-logo.jpg" alt="GAB.OS" className="start-menu-logo" /></div>
    <div className="start-menu-list"> {DESKTOP_APPS.map((app) => {
      return <button key={app.id} className="start-menu-item" onClick={()=>onOpenApp(app.id)}>
        <img src={app.icon} alt="" className="taskbar-tab-icon" /> <span>{app.label}</span>
      </button>
    })}
    </div>
    <div className="start-menu-footer"><button className="start-menu-reboot" onClick={onReboot}>↻ REBOOT GAB.OS</button></div></aside>
}
