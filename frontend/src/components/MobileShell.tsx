import { useState } from "react";
import { DESKTOP_APPS, type WindowAction, type WindowId, type WindowManagerState } from "../types/os";
import { useAvatarFrame } from "../hooks/useAvatarFrame";
import { WindowContent } from "./WindowContent";

interface MobileShellProps {
  state: WindowManagerState;
  initialApiOnline: boolean | null;
  pinnedContext: string | null;
  onPinContext: (ctx: string | null) => void;
  onAction: (action: WindowAction) => void;
  onReboot: () => void;
}

const LEFT_TABS: WindowId[] = ["projects", "about"];
const RIGHT_TABS: WindowId[] = ["resume", "contact"];
type ContentTabId = Exclude<WindowId, "gab_ai">;

/** Hybrid Mobile OS: Option 3 Compowder Bottom Dock + Option 2 Split-Screen Gab.AI! */
export function MobileShell({
  state,
  initialApiOnline,
  pinnedContext,
  onPinContext,
  onAction,
  onReboot,
}: MobileShellProps) {
  const avatarSrc = useAvatarFrame("idle");
  const [contentTab, setContentTab] = useState<ContentTabId>("projects");
  const [isChatOpen, setIsChatOpen] = useState(true);

  // Sync top content pane whenever Gab.AI opens/highlights a non-chat window
  const activeContentTab: ContentTabId =
    state.activeWindow && state.activeWindow !== "gab_ai" ? state.activeWindow : contentTab;

  const activeMeta = DESKTOP_APPS.find((a) => a.id === activeContentTab);

  const selectContentTab = (id: ContentTabId) => {
    setContentTab(id);
    onAction({ type: "open_window", window_id: id });
  };

  const handlePinContext = (ctx: string | null) => {
    onPinContext(ctx);
    if (ctx) setIsChatOpen(true);
  };

  const renderDockButton = (id: ContentTabId) => {
    const app = DESKTOP_APPS.find((a) => a.id === id);
    if (!app) return null;
    const isActive = activeContentTab === id;
    return (
      <button
        key={id}
        type="button"
        className={`mobile-dock-btn ${isActive ? "active" : ""}`}
        onClick={() => selectContentTab(id)}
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

      <div className={`mobile-split ${isChatOpen ? "with-chat" : "full-content"}`}>
        {/* Top Pane: Active Portfolio Window */}
        <section className="mobile-pane mobile-top-pane">
          <WindowContent
            windowId={activeContentTab}
            highlighted={state.highlightedSection[activeContentTab]}
            pinnedContext={pinnedContext}
            onPinContext={handlePinContext}
            onAction={onAction}
          />
        </section>

        {/* Bottom Pane: Persistent Split-Screen Gab.AI Chat (stays mounted so history never resets!) */}
        <section className={`mobile-pane mobile-chat-pane ${isChatOpen ? "open" : "hidden"}`}>
          <WindowContent
            windowId="gab_ai"
            initialApiOnline={initialApiOnline}
            pinnedContext={pinnedContext}
            onPinContext={handlePinContext}
            onAction={onAction}
          />
        </section>
      </div>

      <nav className="mobile-dock" aria-label="GAB.OS Mobile Navigation">
        {LEFT_TABS.map((id) => renderDockButton(id as ContentTabId))}

        <button
          type="button"
          className={`mobile-dock-center ${isChatOpen ? "active" : ""}`}
          onClick={() => setIsChatOpen((open) => !open)}
          aria-label="Toggle Gab.AI Split-Screen Chat"
          title={isChatOpen ? "Hide Gab.AI Chat" : "Show Gab.AI Chat"}
        >
          <img src={avatarSrc} alt="Gab.AI" className="mobile-dock-avatar" />
        </button>

        {RIGHT_TABS.map((id) => renderDockButton(id as ContentTabId))}
      </nav>
    </main>
  );
}
