import type { DesktopAppMeta } from "../types/os";

interface DesktopIconProps {
  app: DesktopAppMeta;
  onOpen: (id: DesktopAppMeta["id"]) => void;
}


export function DesktopIcon({ app, onOpen }: DesktopIconProps) {
    return <button className="desktop-icon" onClick={() => onOpen(app.id)}>
          <img src={app.icon} alt={app.label} className="desktop-icon-glyph" />
          <span className="desktop-icon-label">{app.label}</span>
          </button>
  
}
