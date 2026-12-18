export type WindowId = "projects" | "about" | "resume" | "contact" | "gab_ai";

export interface DesktopAppMeta {
  id: WindowId;
  label: string;
  icon: string;
  title: string;
}

/** Actions dispatched by desktop clicks OR by Gab.AI's backend `ui_actions`! */
export type WindowAction =
  | { type: "open_window"; window_id: WindowId; section?: string }
  | { type: "close_window"; window_id: WindowId }
  | { type: "focus_window"; window_id: WindowId }
  | { type: "highlight_section"; window_id: WindowId; section: string };

export interface WindowManagerState {
  /** Ordered list of currently open window IDs (last = frontmost!). */
  openWindows: WindowId[];
  /** Currently focused window ID (or null if all closed). */
  activeWindow: WindowId | null;
  /** Optional highlighted section per window (e.g. projects -> "findbot"). */
  highlightedSection: Partial<Record<WindowId, string>>;
}

export const DESKTOP_APPS: DesktopAppMeta[] = [
  { id: "gab_ai", label: "Gab.AI", icon: "./icons/gab-ai.jpg", title: "GAB.AI // HOLOGRAPHIC ASSISTANT" },
  { id: "projects", label: "Projects", icon: "./icons/projects.jpg", title: "PROJECTS // PORTFOLIO" },
  { id: "about", label: "About Me", icon: "./icons/about.jpg", title: "ABOUT // GABRIELLE HANDY" },
  { id: "resume", label: "Resume", icon: "./icons/resume.jpg", title: "RESUME // EXPERIENCE" },
  { id: "contact", label: "Contact", icon: "./icons/contact.jpg", title: "CONTACT // LINKS" },
];
