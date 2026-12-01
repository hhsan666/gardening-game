// The onion family: onions (hollow leaves, a golden bulb that sits on the surface and leaves that
// flop when ripe), garlic (flat straps over a white bulb) and leeks (a white shank under a fan).
import { stem, sizeAt, sway, stressed } from './plant-parts.js';

function strapLeaves(ctx, x, y, k, color, t, look, n, h, flop) {
  for (let i = 0; i < n; i += 1) {
    const spread = (i / (n - 1) - 0.5) * 0.7;
    const a = -Math.PI / 2 + spread + sway(t, x + i * 2, 0.04) + look.droop * 0.6 * Math.sign(spread);
    const len = h * k * (0.8 + (i % 2) * 0.25);
    const bend = flop ? (i % 2 ? 22 : -22) : 0;
    stem(ctx, x, y, x + Math.cos(a) * len + bend, y + Math.sin(a) * len + (flop ? len * 0.55 : 0), 3 * k + 0.8, color, bend);
  }
}

export function drawOnion(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  strapLeaves(ctx, x, y - 4, k, stressed(crop.colors[1], look.stress), t, look, 5, 52, g >= 1);
  const r = 2 + 11 * g;
  ctx.fillStyle = crop.colors[0];
  ctx.beginPath();
  ctx.ellipse(x, y - r * 0.25, r, r * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,90,30,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(x, y - r * 0.25, r * 0.55, r * 0.85, 0, 0, Math.PI * 2); ctx.stroke();
}

export function drawGarlic(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  strapLeaves(ctx, x, y - 2, k, stressed(crop.colors[1], look.stress), t, look, 6, 48, false);
  const r = 2 + 8 * g;
  ctx.fillStyle = crop.colors[0];
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x + i * r * 0.45, y + 10 * k + r * 0.6, r * 0.55, r * 0.9, i * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(160,140,110,0.6)';
  ctx.beginPath(); ctx.moveTo(x, y + 10 * k - r * 0.2); ctx.lineTo(x, y + 10 * k + r * 1.4); ctx.stroke();
}

export function drawLeek(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const shank = 30 * k;
  ctx.fillStyle = crop.colors[0];
  ctx.fillRect(x - 4 * k - 1, y - shank, 8 * k + 2, shank + 10 * k);
  const n = 6;
  for (let i = 0; i < n; i += 1) {
    const side = i % 2 ? 1 : -1;
    const a = -Math.PI / 2 + side * (0.25 + i * 0.07) + sway(t, x + i * 3, 0.05) + look.droop * 0.6 * side;
    const len = 44 * k;
    stem(ctx, x, y - shank, x + Math.cos(a) * len, y - shank + Math.sin(a) * len, 4 * k + 1, stressed(crop.colors[1], look.stress), side * 6);
  }
}
