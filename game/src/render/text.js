// Text and panel helpers. One serif face for titles and numbers, one sans for small labels; both
// are system fonts, so nothing is fetched.
import { PAL } from './palette.js';

export const SERIF = 'Georgia, "DejaVu Serif", "Times New Roman", serif';
export const SANS = '"Trebuchet MS", "DejaVu Sans", Verdana, sans-serif';

export function text(ctx, str, x, y, { size = 14, weight = 'normal', color = PAL.ink, align = 'left', base = 'alphabetic', font = SANS, shadow = null, maxWidth } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  if (shadow) {
    ctx.fillStyle = shadow;
    ctx.fillText(str, x + 1, y + 1.5, maxWidth);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y, maxWidth);
}

/** Width of a string in a given style. */
export function measure(ctx, str, size = 14, weight = 'normal', font = SANS) {
  ctx.font = `${weight} ${size}px ${font}`;
  return ctx.measureText(str).width;
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** A parchment panel with a soft shadow and an ink border. */
export function panel(ctx, x, y, w, h, { fill = PAL.parchment, border = PAL.inkSoft, r = 8, shadow = true } = {}) {
  if (shadow) {
    ctx.fillStyle = 'rgba(30,20,10,0.22)';
    roundRect(ctx, x + 2, y + 3, w, h, r);
    ctx.fill();
  }
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

/** Wrap a string into lines no wider than maxWidth. */
export function wrap(ctx, str, maxWidth, size = 12, weight = 'normal', font = SANS) {
  ctx.font = `${weight} ${size}px ${font}`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}
