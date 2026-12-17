/** Zero-dependency Web Audio API retro synth sounds for GAB.OS. */

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtor) audioCtx = new AudioCtor();
  }
  return audioCtx;
}

/** Call on any user click/tap so the browser unlocks Web Audio autoplay. */
export function unlockAudio(): void {
  const ctx = getCtx();
  if (ctx && ctx.state === "suspended") {
    void ctx.resume();
  }
}

/** Cyber-terminal data chirp (bandpass-filtered pitch-drop pulse + tiny click transient). */
export function playKeyTick(): void {
  const ctx = getCtx();
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime;

  // 1. High-tech pitch-drop data chirp
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  const startFreq = 1650 + Math.random() * 550;
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(startFreq * 0.45, now + 0.022);

  filter.type = "bandpass";
  filter.frequency.setValueAtTime(2200, now);
  filter.Q.setValueAtTime(2.0, now);

  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.035);
}

/** Dreamy Y2K / Cyber-Chrome OS wake-up chime (shimmering Cmaj7 arpeggio). */
export function playWakeChime(): void {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === "suspended") void ctx.resume();

  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5]; // C5 E5 G5 B5 C6
  const now = ctx.currentTime;

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = now + idx * 0.075;

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.025, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.95);
  });
}
