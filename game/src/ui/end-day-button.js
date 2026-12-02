// The End the day button: the night's sinking and growing one click (or Enter) away.
import { text, roundRect, SANS } from '../render/text.js';

/** "End the day": the night's sinking and growing, one click (or Enter) away, under the timelapse. */
export function drawEndDayButton(ctx, buttons, onEnd) {
  const w = 124;
  const h = 24;
  const x = 1012 - w;
  const y = 148;
  ctx.fillStyle = '#2c2742';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.fillStyle = '#f3e7b0'; // a crescent moon
  ctx.beginPath(); ctx.arc(x + 15, y + 12, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2742';
  ctx.beginPath(); ctx.arc(x + 18.5, y + 9.5, 6, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'End the day ⏎', x + 28, y + 16.5, { size: 11.5, weight: 'bold', color: '#fff6e0', font: SANS });
  buttons.add(x, y, w, h, onEnd, null, 'endday');
}
