// Tiny WebAudio voice for the conservatory: glass chimes when a difference
// is found (rising with the streak), a wooden tick when the clock winds
// backward on a mistake, a shimmer for hints, and a small arpeggio at the
// end of a room. No audio files; everything is synthesised.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.12) {
  if (!ensureContext() || muted) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5];

export const Sound = {
  unlock() { ensureContext(); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
  found(streak) {
    const note = PENTA[Math.min(streak, PENTA.length - 1)];
    tone(note, 0, 0.5, "sine", 0.14);
    tone(note * 2, 0, 0.3, "sine", 0.05);
    tone(note * 1.5, 0.07, 0.4, "triangle", 0.06);
  },
  mistake() {
    tone(196, 0, 0.18, "square", 0.05);
    tone(147, 0.09, 0.22, "square", 0.05);
    tone(110, 0.2, 0.3, "triangle", 0.08);
  },
  hint() {
    tone(1568, 0, 0.35, "sine", 0.07);
    tone(2093, 0.1, 0.4, "sine", 0.06);
    tone(2637, 0.2, 0.45, "sine", 0.05);
  },
  roomComplete() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.11, 0.6, "triangle", 0.11));
  },
  click() { tone(880, 0, 0.08, "triangle", 0.05); },
};
