// The garden's sounds: a pour (bright water hiss over a gurgle), a seed going in (soft thump and
// pop), a crop lifting out (rustle and a rising pluck), coins, the bedtime chime and a frost tinkle.
import { tone, hiss } from './audio-engine.js';

export const SFX = {
  pour: (a) => { hiss(a, 0.45, { freq: 3200, q: 0.6, gain: 0.12 }); hiss(a, 0.35, { freq: 700, q: 2, gain: 0.08, delay: 0.05 }); },
  sow: (a) => { tone(a, 140, 0.12, { type: 'triangle', gain: 0.25, slide: -40 }); tone(a, 620, 0.08, { gain: 0.08, delay: 0.06 }); hiss(a, 0.15, { freq: 500, gain: 0.07 }); },
  pick: (a) => { hiss(a, 0.2, { freq: 1500, q: 1, gain: 0.08 }); tone(a, 392, 0.12, { type: 'triangle', gain: 0.16 }); tone(a, 587, 0.18, { type: 'triangle', gain: 0.14, delay: 0.08 }); tone(a, 784, 0.22, { gain: 0.1, delay: 0.16 }); },
  coin: (a) => { tone(a, 988, 0.08, { type: 'square', gain: 0.05 }); tone(a, 1319, 0.16, { type: 'square', gain: 0.05, delay: 0.07 }); },
  refill: (a) => { hiss(a, 0.7, { freq: 900, q: 1.5, gain: 0.12 }); tone(a, 220, 0.5, { gain: 0.04, slide: 180 }); },
  deny: (a) => { tone(a, 196, 0.15, { type: 'sawtooth', gain: 0.05 }); },
  night: (a) => { [523, 659, 784, 1047].forEach((f, i) => tone(a, f, 0.9, { gain: 0.07, delay: i * 0.18 })); },
  morning: (a) => { [784, 988, 1175].forEach((f, i) => tone(a, f, 0.25, { gain: 0.05, delay: i * 0.09 })); },
  frost: (a) => { [1568, 2093, 1760].forEach((f, i) => tone(a, f, 0.4, { gain: 0.04, delay: i * 0.11 })); },
  click: (a) => { tone(a, 660, 0.05, { type: 'triangle', gain: 0.06 }); },
  dig: (a) => { hiss(a, 0.25, { freq: 300, q: 1, gain: 0.14 }); tone(a, 110, 0.15, { type: 'triangle', gain: 0.15 }); },
};
