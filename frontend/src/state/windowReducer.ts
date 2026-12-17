import type { WindowAction, WindowManagerState } from "../types/os";

export const initialWindowState: WindowManagerState = {
  openWindows: ["gab_ai"],
  activeWindow: "gab_ai",
  highlightedSection: {},
};

/**
 * TODO (React Lesson 2A): Implement the pure `windowReducer` state machine!
 *
 * Rules (remember: NEVER mutate `state` directly — always return a new object!):
 * 1. "open_window":
 *    - Add `action.window_id` to `openWindows` ONLY if it isn't already there
 *      (or move it to the end so it comes to the front!).
 *    - Set `activeWindow` to `action.window_id`.
 *    - If `action.section` is provided, also store it in `highlightedSection[action.window_id]`.
 * 2. "close_window":
 *    - Filter `action.window_id` out of `openWindows`.
 *    - Set `activeWindow` to the last remaining window in `nextOpen` (or `null` if empty).
 * 3. "focus_window":
 *    - Move `action.window_id` to the end of `openWindows` (so it renders on top!)
 *      and set `activeWindow` to `action.window_id`.
 * 4. "highlight_section":
 *    - Open/focus `action.window_id` AND set `highlightedSection[action.window_id] = action.section`.
 */
export function windowReducer(
  state: WindowManagerState,
  action: WindowAction
): WindowManagerState {
  switch (action.type) {
    case "open_window":
      const nextOpen = [...state.openWindows.filter((id)=>id!== action.window_id), action.window_id];
      let updatedState = {...state, openWindows: nextOpen, activeWindow: action.window_id,
          highlightedSection: action.section
          ? { ...state.highlightedSection, [action.window_id]: action.section }
          : state.highlightedSection
       }
    
      return updatedState
    case "close_window":
      const nextClose = [...state.openWindows.filter((id)=>id!== action.window_id)];
      const activeWindow =  nextClose.at(-1) ?? null
      return {...state, openWindows: nextClose, activeWindow:activeWindow}
    case "focus_window":
      const nextFocus = [...state.openWindows.filter((id)=>id!== action.window_id), action.window_id];
      
      return {...state, openWindows:nextFocus, activeWindow:action.window_id};
    case "highlight_section":
      const nextHighlight = [...state.openWindows.filter((id)=>id!== action.window_id), action.window_id];
      
      return {...state, openWindows:nextHighlight, activeWindow:action.window_id, highlightedSection:{ ...state.highlightedSection, [action.window_id]: action.section }};
    default:
      return state;
  }
}
