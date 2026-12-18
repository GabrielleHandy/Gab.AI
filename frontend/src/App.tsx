import { useReducer, useState } from "react";
import { BootScreen } from "./components/BootScreen";
import { initialWindowState, windowReducer } from "./state/windowReducer";
import { Taskbar } from "./components/Taskbar";
import { DESKTOP_APPS, WindowAction } from "./types/os";
import { DesktopIcon } from "./components/DesktopIcon";
import { RetroWindow } from "./components/RetroWindow";
import { WindowContent } from "./components/WindowContent";
import { useAvatarFrame } from "./hooks/useAvatarFrame";
import { useIsMobile } from "./hooks/useIsMobile";
import { StartMenu } from "./components/StartMenu";
import { MobileShell } from "./components/MobileShell";

/**
 * React Lesson 1:
 *   - Track `isBooted` with `useState(false)`
 *   - While `!isBooted`, render `<BootScreen onComplete={() => setIsBooted(true)} />`
 *   - Once booted, show the GAB.OS desktop placeholder (we'll build icons & windows in Lessons 2–3!)
 */
export default function App() {
  // TODO (React Lesson 1): replace `true` with `useState(false)` and render <BootScreen /> first!
  const [isBooted, setIsBooted] = useState(false);
  const [initialApiOnline, setInitialApiOnline] = useState<boolean | null>(null);
  const [state, dispatch] = useReducer(windowReducer, initialWindowState);
  const [isStartOpen, setIsStartOpen] = useState(false);
  const [pinnedContext, setPinnedContext] = useState<string | null>(null);
  const avatarSrc = useAvatarFrame("idle");
  const isMobile = useIsMobile();
  const isAiOpen = state.openWindows.includes("gab_ai");
  if (!isBooted) {
    return (
      <BootScreen
        onComplete={(online) => {
          setInitialApiOnline(online);
          setIsBooted(true);
        }}
      />
    );
  }

  if (isMobile) {
    return (
      <MobileShell
        state={state}
        initialApiOnline={initialApiOnline}
        pinnedContext={pinnedContext}
        onPinContext={(ctx) => {
          setPinnedContext(ctx);
          if (ctx) dispatch({ type: "open_window", window_id: "gab_ai" });
        }}
        onAction={dispatch}
        onReboot={() => setIsBooted(false)}
      />
    );
  }

  return (
    <main
      className="desktop"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 50%, rgba(11, 6, 20, 0.15) 0%, rgba(6, 2, 11, 0.55) 100%), url("./gab-os-wallpaper.jpg")',
      }}
    >
      <img src="./gab-os-logo.jpg" alt="" className="desktop-watermark" />
      <div className="desktop-workspace">
    <nav className="icon-column">
      {DESKTOP_APPS.filter((app)=> app.id !== "gab_ai").map( app => 
      {return <DesktopIcon key={app.id} app= {app} onOpen={(id)=> dispatch({type:"open_window", window_id:id})} />})}
    </nav>
    <div className="windows-layer">
      {state.openWindows.map((id)=> 
      {
      let app = DESKTOP_APPS.find(window => (window.id === id));
      if(app){
        return <RetroWindow 
        key={id}
        title={app.label}
        isActive = {state.activeWindow === id}
        stackIndex={state.openWindows.indexOf(id)}
        onFocus={() => dispatch({ type: "focus_window", window_id: id })}
        onClose={()=> dispatch({type:"close_window", window_id:id})}
        initialX={id === "gab_ai" ? Math.max(480, window.innerWidth - 620) : 8}
      ><WindowContent
        windowId={id}
        highlighted={state.highlightedSection[id]}
        initialApiOnline={initialApiOnline}
        pinnedContext={pinnedContext}
        onPinContext={(ctx) => {
          setPinnedContext(ctx);
          if (ctx) dispatch({ type: "open_window", window_id: "gab_ai" });
        }}
        onAction={dispatch}
      /></RetroWindow>
      }
      }
        )}
    </div>
  </div>
      {!isAiOpen && (
  <button
    className="floating-avatar-btn"
    onClick={() => dispatch({ type: "open_window", window_id: "gab_ai" })}
  >
    <img src={avatarSrc} alt="Gab.AI" width={96} height={96} className="hologram-avatar" />
  </button>
)}    
{isStartOpen && (
  <StartMenu
    onOpenApp={(id) => {
      dispatch({ type: "open_window", window_id: id });
      setIsStartOpen(false);
    }}
    onReboot={() => {
      setIsStartOpen(false);
      setIsBooted(false);
    }}
  />
)}
       <Taskbar
    openWindows={state.openWindows}
    activeWindow={state.activeWindow}
    onSelectWindow={(id) => dispatch({ type: "focus_window", window_id: id })}
    onStartClick={() => setIsStartOpen((open) => !open)}
  />
    </main>
  );
}
