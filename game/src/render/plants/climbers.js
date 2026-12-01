// Climbers on their supports: peas on hazel twigs (white flowers, plump pods), runner beans up a
// bamboo pole (scarlet flowers, long pods) and cucumbers on a little trellis (yellow flowers).
import { leaf, stem, flower, sizeAt, sway, stressed } from './plant-parts.js';

function cane(ctx, x, y, h, color = '#c9a56b') {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x, y + 4);
  ctx.lineTo(x + 2, y - h);
  ctx.stroke();
}

function climb(ctx, x, y, h, k, color, t, look, leafLen, leafW) {
  const turns = 7;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i <= 40; i += 1) {
    const f = i / 40;
    ctx.lineTo(x + Math.sin(f * turns * Math.PI) * 4 + sway(t, x, 2) * f, y - h * f);
  }
  ctx.stroke();
  const n = Math.round(4 + 8 * k);
  for (let i = 0; i < n; i += 1) {
    const f = (i + 0.5) / n;
    const side = i % 2 ? 1 : -1;
    leaf(ctx, x, y - h * f, (side > 0 ? -0.4 : Math.PI + 0.4) + sway(t, x + i * 9, 0.08) + look.droop * side * 0.8, leafLen * k, leafW * k, color, 'rgba(255,255,255,0.3)');
  }
}

export function drawPeas(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const h = 100 * k;
  cane(ctx, x - 6, y, 104, '#a88a5a');
  cane(ctx, x + 6, y, 98, '#a88a5a');
  climb(ctx, x, y, h, k, stressed(crop.colors[0], look.stress), t, look, 12, 5);
  if (g >= 0.7) for (let i = 0; i < 4; i += 1) flower(ctx, x + (i % 2 ? 9 : -9), y - h * (0.35 + i * 0.15), 4, '#ffffff', '#e9e3f2');
  if (g >= 0.85) {
    for (let i = 0; i < 4; i += 1) {
      const px = x + (i % 2 ? 11 : -11);
      const py = y - h * (0.3 + i * 0.14);
      ctx.fillStyle = crop.colors[1];
      ctx.beginPath();
      ctx.ellipse(px, py + 7, 3.2, 9, i % 2 ? -0.2 : 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawBeans(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const h = 150 * k;
  cane(ctx, x, y, 158);
  climb(ctx, x, y, h, k, stressed(crop.colors[0], look.stress), t, look, 16, 8);
  if (g >= 0.7) for (let i = 0; i < 5; i += 1) flower(ctx, x + (i % 2 ? 10 : -10), y - h * (0.3 + i * 0.13), 4, crop.colors[1], '#9b2a20');
  if (g >= 0.85) {
    ctx.strokeStyle = '#4f8f3a';
    ctx.lineWidth = 3.2;
    for (let i = 0; i < 5; i += 1) {
      const px = x + (i % 2 ? 9 : -9);
      const py = y - h * (0.25 + i * 0.12);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + (i % 2 ? 4 : -4), py + 12, px, py + 24); ctx.stroke();
    }
  }
}

export function drawCucumber(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const h = 100 * k;
  ctx.strokeStyle = '#b08d5a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 16, y - 104, 32, 104);
  ctx.beginPath(); ctx.moveTo(x - 16, y - 52); ctx.lineTo(x + 16, y - 52); ctx.moveTo(x, y - 104); ctx.lineTo(x, y); ctx.stroke();
  const n = Math.round(3 + 6 * k);
  stem(ctx, x, y, x + 3, y - h, 2.4, stressed(crop.colors[0], look.stress), 8);
  for (let i = 0; i < n; i += 1) {
    const f = (i + 0.6) / n;
    const side = i % 2 ? 1 : -1;
    leaf(ctx, x, y - h * f, (side > 0 ? -0.2 : Math.PI + 0.2) + sway(t, x + i * 7, 0.07) + look.droop * side, 20 * k, 11 * k, stressed(crop.colors[0], look.stress), 'rgba(220,240,190,0.5)');
  }
  if (g >= 0.7) for (let i = 0; i < 3; i += 1) flower(ctx, x + (i % 2 ? 12 : -12), y - h * (0.4 + i * 0.2), 4.5, '#f6d23c', '#e0a320');
  if (g >= 0.85) {
    for (let i = 0; i < 2; i += 1) {
      const cx = x + (i ? 9 : -9);
      const cy = y - h * (0.35 + i * 0.25);
      ctx.fillStyle = crop.colors[0];
      ctx.beginPath(); ctx.ellipse(cx, cy + 12, 4.5, 15 * (g >= 1 ? 1 : 0.7), 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.colors[1];
      for (let d = 0; d < 4; d += 1) ctx.fillRect(cx - 1, cy + 2 + d * 6, 1.5, 1.5);
    }
  }
}
