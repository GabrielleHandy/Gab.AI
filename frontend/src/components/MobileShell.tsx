import { DESKTOP_APPS, type WindowAction, type WindowId, type WindowManagerState } from "../types/os";
import { useAvatarFrame } from "../hooks/useAvatarFrame";
import { WindowContent } from "./WindowContent";

interface MobileShellProps {
  state: WindowManagerState;
  pinnedContext: string | null;
  onPinContext: (ctx: string | null) => void;
  onAction: (action: WindowAction) => void;
  onReboot: () => void;
}

const LEFT_TABS: WindowId[] = ["projects", "about"];
const RIGHT_TABS: WindowId[] = ["resume", "contact"];

/** Option 3 — Compowder Bottom-Dock Mobile OS (<= 768px). */
export function MobileShell({
  state,
  pinnedContext,
  onPinContext,
  onAction,
  onReboot,
}: MobileShellProps) {
  const avatarSrc = useAvatarFrame("idle");
  const activeTab: WindowId = state.activeWindow ?? "projects";
  const activeMeta = DESKTOP_APPS.find((a) => a.id === activeTab);

  const selectTab = (id: WindowId) => {
    onAction({ type: "open_window", window_id: id });
  };

  const renderDockButton = (id: WindowId) => {
    const app = DESKTOP_APPS.find((a) => a.id === id);
    if (!app) return null;
    const isActive = activeTab === id;
    return (
      <button
        key={id}
        type="button"
        className={`mobile-dock-btn ${isActive ? "active" : ""}`}
        onClick={() => selectTab(id)}
      >
        <img src={app.icon} alt="" className="mobile-dock-icon" />
        <span>{app.label}</span>
      </button>
    );
  };

  return (
    <main
      className="mobile-shell"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 45%, rgba(11, 6, 20, 0.25) 0%, rgba(6, 2, 11, 0.72) 100%), url("./gab-os-wallpaper.jpg")',
      }}
    >
      <header className="mobile-header">
        <div className="mobile-brand">
          <span className="mobile-brand-title">GAB.OS</span>
          <span className="mobile-brand-sub">// {activeMeta?.label.toUpperCase()}</span>
        </div>
        <button
          type="button"
          className="mobile-reboot-btn"
          onClick={onReboot}
          title="Reboot GAB.OS"
        >
          ↻
        </button>
      </header>

      <section className="mobile-content">
        <WindowContent
          windowId={activeTab}
          highlighted={state.highlightedSection[activeTab]}
          pinnedContext={pinnedContext}
          onPinContext={onPinContext}
          onAction={onAction}
        />
      </section>

      <nav className="mobile-dock" aria-label="GAB.OS Mobile Navigation">
        {LEFT_TABS.map(renderDockButton)}

        <button
          type="button"
          className={`mobile-dock-center ${activeTab === "gab_ai" ? "active" : ""}`}
          onClick={() => selectTab("gab_ai")}
          aria-label="Open Gab.AI Assistant"
        >
          <img src={avatarSrc} alt="Gab.AI" className="mobile-dock-avatar" />
        </button>

        {RIGHT_TABS.map(renderDockButton)}
      </nav>
    </main>
  );
}
