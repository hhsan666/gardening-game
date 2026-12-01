// A quiet, slowly wandering tune for the garden: a pentatonic melody over a soft drone, one note
// every half second, in a key that changes with the season. Seeded, so a season always hums the same.
import { tone } from './audio-engine.js';
import { makeRng } from '../core/rng.js';

const ROOTS = [261.63, 293.66, 220.0, 196.0];
const SCALE = [0, 2, 4, 7, 9, 12, 14];

export function createMusic() {
  return { next: 0, step: 0, rng: makeRng(7), on: true };
}

export function tickMusic(music, audio, season, t) {
  if (!music.on || !audio.ctx || audio.muted) return;
  if (t < music.next) return;
  music.next = t + 0.55;
  const root = ROOTS[season % 4];
  if (music.step % 8 === 0) tone(audio, root / 2, 4.2, { type: 'sine', gain: 0.035 });
  if (music.rng.chance(0.62)) {
    const semis = SCALE[Math.floor(music.rng.next() * SCALE.length)];
    tone(audio, root * Math.pow(2, semis / 12), 0.9, { type: 'triangle', gain: 0.03 });
  }
  music.step += 1;
}
