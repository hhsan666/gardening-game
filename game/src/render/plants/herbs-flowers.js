// Basil (bright paired leaves, white flower spikes) and marigolds (feathery leaves, orange pompoms
// that keep aphids off the plots beside them).
import { leaf, stem, sizeAt, sway, stressed } from './plant-parts.js';

export function drawBasil(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const h = 42 * k;
  // a bushy mound of bright, cupped leaves on several stems, white flower spikes on top when it flowers
  for (const dx of [-8, -4, 0, 4, 8]) {
    const top = h * (dx === 0 ? 1 : 0.78 + Math.abs(dx) * -0.01);
    stem(ctx, x, y, x + dx * 1.5, y - top, 1.8, '#5f8f40');
    for (let i = 0; i < 4; i += 1) {
      const yy = y - top * (0.22 + i * 0.22);
      const xx = x + dx * (0.5 + i * 0.28);
      const c = stressed(i % 2 ? crop.colors[0] : crop.colors[1], look.stress);
      leaf(ctx, xx, yy, -0.55 + sway(t, xx, 0.05) + look.droop, 11 * k, 6.5 * k, c, 'rgba(240,255,220,0.5)');
      leaf(ctx, xx, yy, Math.PI + 0.55 + sway(t, xx, 0.05) - look.droop, 11 * k, 6.5 * k, c, 'rgba(240,255,220,0.5)');
    }
  }
  if (g >= 0.7) {
    ctx.fillStyle = '#f4f2ec';
    for (const dx of [-6, 0, 6]) for (let i = 0; i < 4; i += 1) ctx.fillRect(x + dx * 1.5 - 1.5, y - h - 2 - i * 3.5 + Math.abs(dx) * 0.8, 3, 2.5);
  }
}

export function drawMarigold(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const h = 36 * k;
  for (let i = 0; i < 7; i += 1) {
    const a = -Math.PI / 2 + (i - 3) * 0.32 + sway(t, x + i * 5, 0.06) + look.droop * 0.6 * Math.sign(i - 3);
    stem(ctx, x, y, x + Math.cos(a) * h, y + Math.sin(a) * h, 1.4, stressed(crop.colors[1], look.stress));
    for (let j = 1; j <= 3; j += 1) {
      const px = x + Math.cos(a) * h * (j / 3.4);
      const py = y + Math.sin(a) * h * (j / 3.4);
      leaf(ctx, px, py, a - 1, 6 * k, 2 * k, stressed(crop.colors[1], look.stress));
      leaf(ctx, px, py, a + 1, 6 * k, 2 * k, stressed(crop.colors[1], look.stress));
    }
  }
  if (g >= 0.7) {
    const blooms = [[-9, -h * 0.95], [3, -h * 1.05], [12, -h * 0.85]];
    for (const [dx, dy] of blooms) {
      const bx = x + dx;
      const by = y + dy;
      ctx.fillStyle = crop.colors[0];
      ctx.beginPath(); ctx.arc(bx, by, 6.5 * k, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f9c13a';
      ctx.beginPath(); ctx.arc(bx, by, 3.6 * k, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(160,70,10,0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(bx, by, 5.2 * k, 0, Math.PI * 2); ctx.stroke();
    }
  }
}
