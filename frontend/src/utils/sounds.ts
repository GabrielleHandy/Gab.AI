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

/** Warm, mellow Y2K / Cyber-Chrome OS wake-up chord (low-passed Cmaj7 pad). */
export function playWakeChime(): void {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === "suspended") void ctx.resume();

  const notes = [261.63, 329.63, 392.0, 493.88]; // Warm C4 E4 G4 B4 (octave lower!)
  const now = ctx.currentTime;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(900, now);
  filter.connect(ctx.destination);

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = now + idx * 0.085;

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.022, start + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.0);

    osc.connect(gain);
    gain.connect(filter);
    osc.start(start);
    osc.stop(start + 1.05);
  });
}
