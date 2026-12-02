// The fast-forward badge ('=' doubles the pace of the working day, '-' returns to normal), drawn on
// the garden and the night only, under the timelapse card and the end-of-day button.
import { text, SANS } from '../render/text.js';

export function drawPaceBadge(ctx, timeScale) {
  if (timeScale <= 1) return;
  ctx.fillStyle = 'rgba(30,20,10,0.6)';
  ctx.fillRect(960, 178, 52, 20);
  text(ctx, `▶▶ x${timeScale}`, 986, 192, { size: 12, weight: 'bold', align: 'center', color: '#fff6e0', font: SANS });
}
