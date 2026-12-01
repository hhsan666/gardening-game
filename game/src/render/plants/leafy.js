// Leaf crops: lettuce (pale ruffled rosette closing to a head), spinach (dark spades on stalks),
// kale (a tall stem of frilly blue-green leaves) and cabbage (splayed leaves round a tight ball).
import { leaf, ruffledLeaf, stem, sizeAt, sway, stressed } from './plant-parts.js';

export function drawLettuce(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const [c1, c2] = crop.colors;
  const n = 5 + Math.round(g * 4);
  for (let i = 0; i < n; i += 1) {
    const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.6 + sway(t, x + i, 0.04) + look.droop * 0.5 * Math.sign(i - n / 2);
    ruffledLeaf(ctx, x, y - 2, a, 30 * k, 8 * k, stressed(i % 2 ? c1 : c2, look.stress), 'rgba(255,255,255,0.35)');
  }
  if (g >= 0.7) {
    ctx.fillStyle = stressed(c2, look.stress);
    ctx.beginPath();
    ctx.ellipse(x, y - 14 * k, 15 * k, 13 * k, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(80,140,60,0.5)';
    ctx.lineWidth = 1;
    for (let i = -1; i <= 1; i += 1) { ctx.beginPath(); ctx.arc(x + i * 5 * k, y - 14 * k, 9 * k, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  }
}

export function drawSpinach(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const [c1, c2] = crop.colors;
  const n = 4 + Math.round(g * 5);
  for (let i = 0; i < n; i += 1) {
    const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.0 + sway(t, x + i * 3, 0.05) + look.droop * 0.6 * Math.sign(i - n / 2 + 0.5);
    const len = (26 + (i % 3) * 5) * k;
    const sx = x + Math.cos(a) * len * 0.45;
    const sy = y + Math.sin(a) * len * 0.45;
    stem(ctx, x, y, sx, sy, 1.6, stressed('#5f8f3c', look.stress));
    leaf(ctx, sx, sy, a, len * 0.62, 9 * k, stressed(i % 2 ? c1 : c2, look.stress), 'rgba(220,240,200,0.45)');
  }
}

export function drawKale(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const h = 62 * k;
  stem(ctx, x, y, x, y - h, 3.5 * k + 1, stressed('#6f8f6a', look.stress));
  const [c1, c2] = crop.colors;
  const n = 4 + Math.round(g * 6);
  for (let i = 0; i < n; i += 1) {
    const yy = y - h * (0.25 + 0.75 * (i / n));
    const side = i % 2 ? 1 : -1;
    const a = (side > 0 ? -0.5 : Math.PI + 0.5) + sway(t, x + i * 5, 0.06) + look.droop * 0.7 * side;
    ruffledLeaf(ctx, x, yy, a, 30 * k * (1 - i / (n * 1.6)), 7 * k, stressed(i % 3 ? c1 : c2, look.stress), 'rgba(200,220,210,0.4)');
  }
  ruffledLeaf(ctx, x, y - h, -Math.PI / 2, 16 * k, 6 * k, stressed(c2, look.stress));
}

export function drawCabbage(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const [c1, c2] = crop.colors;
  for (let i = 0; i < 6; i += 1) {
    const a = Math.PI + 0.25 + (i / 5) * (Math.PI - 0.5) + sway(t, x + i, 0.03) + look.droop * 0.3;
    leaf(ctx, x, y - 4, a, 34 * k, 13 * k, stressed(i % 2 ? c1 : '#6a9c62', look.stress), 'rgba(230,245,220,0.6)');
  }
  if (g >= 0.38) {
    const r = (g >= 0.7 ? 18 : 11) * k;
    ctx.fillStyle = stressed(c2, look.stress);
    ctx.beginPath();
    ctx.arc(x, y - r - 2, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(110,160,90,0.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - r - 2, r * 0.8, -1.2, 1.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + r * 0.3, y - r - 2, r * 0.8, Math.PI - 1.2, Math.PI + 1.2); ctx.stroke();
  }
}
