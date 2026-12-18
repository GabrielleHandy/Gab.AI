import { useEffect, useState } from "react";

const FRAMES = {
  idle: "./gab-ai-avatar.jpg",
  blink: "./gab-ai-blink.jpg",
  speaking: "./gab-ai-speaking.jpg",
};

/**
 * TODO (React Bonus Lesson — Custom Hook!):
 * Return the active avatar image URL based on `status`:
 *   - While `status === "speaking"`: alternate between `FRAMES.idle` and `FRAMES.speaking` every ~180ms!
 *   - Otherwise (`"idle"` / `"thinking"`): blink (`FRAMES.blink` for 160ms) every ~3800ms!
 *   - Remember to return cleanup functions (`clearInterval` / `clearTimeout`)!
 */
export function useAvatarFrame(status: "idle" | "thinking" | "speaking" = "idle"): string {
  const [src, setSrc] = useState(FRAMES.idle);

  // Preload frames once so swaps have zero flicker
  useEffect(() => {
    Object.values(FRAMES).forEach((url) => {
      const img = new Image();
      img.src = url;
    });
  }, []);

  useEffect(() => {
    if (status === "speaking") {
      let talkTimer = setInterval(() => {
        setSrc((prev) => (prev === FRAMES.speaking ? FRAMES.idle : FRAMES.speaking));
      }, 180);
      return () => clearInterval(talkTimer);
    }

    setSrc(FRAMES.idle);
    let resetTimer: number | undefined;

    const blinkTimer = window.setInterval(() => {
      setSrc(FRAMES.blink);
      resetTimer = window.setTimeout(() => setSrc(FRAMES.idle), 160);
    }, 3800);

    return () => {
      clearInterval(blinkTimer);
      clearTimeout(resetTimer);
    };
  }, [status]);

  return src;
}
