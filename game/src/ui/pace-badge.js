// The fast-forward badge ('=' doubles the pace of the working day, '-' returns to normal), drawn on
// the garden and the night only, clear of the timelapse card.
import { text, SANS } from '../render/text.js';

export function drawPaceBadge(ctx, timeScale) {
  if (timeScale <= 1) return;
  ctx.fillStyle = 'rgba(30,20,10,0.6)';
  ctx.fillRect(964, 150, 52, 20);
  text(ctx, `▶▶ x${timeScale}`, 990, 164, { size: 12, weight: 'bold', align: 'center', color: '#fff6e0', font: SANS });
}
