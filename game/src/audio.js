// audio.js — tiny synthesized sounds, no audio files.
// One job: turn game moments into short Web Audio notes, created only after
// the player's first gesture so browsers allow them.

let ctx = null;
let muted = false;

/** Create the audio context on the first user gesture. Safe to call often. */
export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, start, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** A soft wooden click for any hotspot that answers. */
export function playClick() {
  tone(620, 0, 0.09, 'triangle', 0.12, 420);
}

/** A warm two-note pour when the tea is brewed. */
export function playPour() {
  tone(392, 0, 0.16, 'sine', 0.14);
  tone(523, 0.12, 0.22, 'sine', 0.14);
  tone(300, 0.05, 0.3, 'sine', 0.05, 520);
}

/** A bright chime when Kunang glows again. */
export function playGlow() {
  tone(659, 0, 0.18, 'sine', 0.15);
  tone(784, 0.1, 0.2, 'sine', 0.15);
  tone(1047, 0.2, 0.4, 'sine', 0.12);
}

/** A low brass clunk when the shrine lock opens. */
export function playUnlock() {
  tone(220, 0, 0.12, 'square', 0.08, 160);
  tone(330, 0.1, 0.3, 'triangle', 0.12);
}

/** A short dawn melody for the win. */
export function playWin() {
  const notes = [523, 659, 784, 1047, 784, 1047];
  notes.forEach((n, i) => tone(n, i * 0.14, 0.32, 'sine', 0.14));
}

/** A gentle "hmm" for a wrong combination. */
export function playNope() {
  tone(233, 0, 0.16, 'triangle', 0.08, 196);
}
