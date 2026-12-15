// audio-blips.js — tiny WebAudio chimes, no assets, created on first input.

let ctx = null;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensureCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const blips = {
  found(streak = 1) {
    const base = 620 + Math.min(streak, 8) * 45;
    tone(base, 0, 0.16, 'sine', 0.14);
    tone(base * 1.5, 0.07, 0.2, 'sine', 0.11);
  },
  wrong() {
    tone(170, 0, 0.22, 'triangle', 0.13);
    tone(128, 0.05, 0.26, 'triangle', 0.1);
  },
  hint() {
    tone(880, 0, 0.14, 'sine', 0.09);
    tone(1174, 0.1, 0.18, 'sine', 0.09);
  },
  victory() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3, 'sine', 0.12));
  },
  click() {
    tone(440, 0, 0.06, 'sine', 0.05);
  },
};
