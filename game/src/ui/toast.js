// One short message at a time, floating up from where it happened ("+3 Radish", "Can empty").
// A new message replaces the old one, so messages never pile up over the scene.
import { text, SANS } from '../render/text.js';
import { announce } from './announce.js';

export function createToast() {
  return { msg: null };
}

export function showToast(toast, str, x, y, good = true) {
  toast.msg = { str, x: Math.max(150, Math.min(874, x)), y, t: 0, good };
  announce(str);
}

export function updateToast(toast, dt) {
  if (!toast.msg) return;
  toast.msg.t += dt;
  if (toast.msg.t > 1.8) toast.msg = null;
}

export function drawToast(ctx, toast) {
  const m = toast.msg;
  if (!m) return;
  const a = Math.min(1, 2.2 - m.t);
  ctx.globalAlpha = Math.max(0, a);
  // it floats up, but never into the headline and the first-days tip above y 176
  text(ctx, m.str, m.x, Math.max(176, m.y - m.t * 22), { size: 15, weight: 'bold', align: 'center', color: m.good ? '#fffbe8' : '#ffd9c8', font: SANS, shadow: 'rgba(30,20,10,0.75)' });
  ctx.globalAlpha = 1;
}
