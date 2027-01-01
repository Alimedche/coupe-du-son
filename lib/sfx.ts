"use client";

import { getSave } from "./store";

let ctx: AudioContext | null = null;

function tone(freq: number, at: number, dur: number, type: OscillatorType, vol: number, to = freq) {
  const c = ctx!;
  const o = c.createOscillator();
  const g = c.createGain();
  const t = c.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur);
}

const SOUNDS = {
  pop: () => tone(420, 0, 0.09, "triangle", 0.12, 720),
  whistle: () => {
    tone(2300, 0, 0.14, "square", 0.025, 2450);
    tone(2300, 0.19, 0.4, "square", 0.025, 2400);
  },
  goal: () => [392, 523, 659].forEach((f, i) => tone(f, i * 0.08, 0.22, "triangle", 0.12)),
  miss: () => tone(220, 0, 0.3, "sawtooth", 0.05, 110),
  win: () => [523, 523, 523, 698, 880, 1047].forEach((f, i) => tone(f, i * 0.13, 0.35, "triangle", 0.13)),
};

export function sfx(name: keyof typeof SOUNDS) {
  if (getSave().muted) return;
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    SOUNDS[name]();
  } catch {
    // Pas de Web Audio : le jeu reste jouable sans bruitages.
  }
}
