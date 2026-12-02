// Root crops show their best part underground, in the cross-section: radish globes, carrot and
// parsnip tapers, beetroot and turnip shoulders at the surface, potato tubers in the subsoil and the
// Loamberry's violet fruit hanging from root tips down in the deep clay.
import { leaf, ruffledLeaf, stem, sizeAt, sway, stressed, roundFruit } from './plant-parts.js';
import { PX_PER_CM } from '../../garden/beds-layout.js';

function featheryTop(ctx, x, y, k, color, t, look, n = 5, h = 40) {
  for (let i = 0; i < n; i += 1) {
    const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 1.3 + sway(t, x + i * 4, 0.07) + look.droop * 0.8 * Math.sign(i - (n - 1) / 2);
    const len = h * k * (0.8 + (i % 2) * 0.25);
    const ex = x + Math.cos(a) * len;
    const ey = y + Math.sin(a) * len;
    stem(ctx, x, y, ex, ey, 1.3, color, 0);
    for (let j = 1; j <= 5; j += 1) {
      const f = j / 6;
      const px = x + Math.cos(a) * len * f;
      const py = y + Math.sin(a) * len * f;
      leaf(ctx, px, py, a - 0.9, 6 * k, 2.2 * k, color);
      leaf(ctx, px, py, a + 0.9, 6 * k, 2.2 * k, color);
    }
  }
}

function broadTop(ctx, x, y, k, color, stalk, t, look, n = 5, len = 22) {
  for (let i = 0; i < n; i += 1) {
    const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 1.8 + sway(t, x + i * 4, 0.05) + look.droop * 0.7 * Math.sign(i - (n - 1) / 2);
    const l = len * k * (0.85 + (i % 2) * 0.2);
    const sx = x + Math.cos(a) * l * 0.4;
    const sy = y + Math.sin(a) * l * 0.4;
    stem(ctx, x, y, sx, sy, 1.6, stalk);
    leaf(ctx, sx, sy, a, l * 0.7, 7 * k, color, stalk);
  }
}

export function drawRadish(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  broadTop(ctx, x, y - 2, k, stressed('#6aa84f', look.stress), '#a86a5a', t, look, 5, 26);
  const r = 3 + 9 * g;
  ctx.fillStyle = crop.colors[0];
  ctx.beginPath();
  ctx.ellipse(x, y + r * 0.7, r, r * 1.05, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.colors[1];
  ctx.beginPath();
  ctx.ellipse(x, y + r * 1.45, r * 0.45, r * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  stem(ctx, x, y + r * 1.7, x + 1, y + r * 1.7 + 12 * k, 1, '#e9d9c4');
}

export function drawCarrot(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  featheryTop(ctx, x, y - 2, k, stressed(crop.colors[1], look.stress), t, look, 5, 44);
  taper(ctx, x, y, 6 * k + 1, (6 + 66 * g) * k, crop.colors[0], '#c96a1a');
}

export function drawParsnip(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  broadTop(ctx, x, y - 2, k, stressed(crop.colors[1], look.stress), '#8aa86a', t, look, 6, 30);
  taper(ctx, x, y, 7 * k + 1, (8 + 92 * g) * k, crop.colors[0], '#c9b78f');
}

function taper(ctx, x, y, w, len, fill, ring) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x - w, y - 2);
  ctx.quadraticCurveTo(x - w * 0.8, y + len * 0.6, x, y + len);
  ctx.quadraticCurveTo(x + w * 0.8, y + len * 0.6, x + w, y - 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = ring;
  ctx.lineWidth = 1;
  for (let f = 0.2; f < 0.9; f += 0.17) {
    const ww = w * (1 - f) * 0.9;
    ctx.beginPath();
    ctx.moveTo(x - ww, y + len * f);
    ctx.lineTo(x + ww * 0.4, y + len * f + 1);
    ctx.stroke();
  }
}

export function drawBeetroot(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  broadTop(ctx, x, y - 4, k, stressed('#4f8a3c', look.stress), crop.colors[1], t, look, 5, 30);
  const r = 3 + 11 * g;
  ctx.fillStyle = crop.colors[0];
  ctx.beginPath();
  ctx.ellipse(x, y + r * 0.35, r, r * 0.95, 0, 0, Math.PI * 2);
  ctx.fill();
  stem(ctx, x, y + r * 1.2, x - 1, y + r * 1.2 + 16 * k, 1.2, crop.colors[0]);
}

export function drawTurnip(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  broadTop(ctx, x, y - 4, k, stressed('#6c9f54', look.stress), '#9bbb80', t, look, 5, 28);
  const r = 3 + 12 * g;
  ctx.fillStyle = crop.colors[0];
  ctx.beginPath();
  ctx.ellipse(x, y + r * 0.3, r, r * 0.92, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.colors[1];
  ctx.beginPath();
  ctx.ellipse(x, y - r * 0.25, r * 0.92, r * 0.45, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  stem(ctx, x, y + r * 1.2, x, y + r * 1.2 + 14 * k, 1.1, '#e8dccb');
}

export function drawPotato(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const n = 5 + Math.round(g * 3);
  for (let i = 0; i < n; i += 1) {
    const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.2 + sway(t, x + i * 3, 0.05) + look.droop * 0.6 * Math.sign(i - n / 2);
    const len = 34 * k;
    stem(ctx, x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, 2, stressed('#5f8f45', look.stress), 3);
    ruffledLeaf(ctx, x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5, a, len * 0.55, 6 * k, stressed(crop.colors[1], look.stress));
  }
  if (g >= 0.7 && g < 1) for (let i = 0; i < 3; i += 1) roundFruit(ctx, x - 10 + i * 10, y - 34 * k, 3, i % 2 ? '#f4f0f8' : '#c9b3e0');
  if (g >= 0.38) {
    const count = 2 + Math.round(g * 4);
    for (let i = 0; i < count; i += 1) {
      const tx = x - 16 + ((i * 13) % 32);
      const ty = y + 14 * PX_PER_CM / 2.85 + 8 + ((i * 17) % 30);
      ctx.fillStyle = crop.colors[0];
      ctx.beginPath();
      ctx.ellipse(tx, ty, (4 + 4 * g), (3 + 3 * g), i, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(90,60,30,0.5)';
      ctx.fillRect(tx - 1, ty - 1, 1.5, 1.5);
    }
  }
}

export function drawLoamberry(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  for (let i = 0; i < 4; i += 1) {
    const a = -Math.PI / 2 + (i - 1.5) * 0.6 + sway(t, x + i * 5, 0.05) + look.droop * 0.5;
    ruffledLeaf(ctx, x, y - 2, a, 20 * k, 6 * k, stressed(i % 2 ? crop.colors[1] : '#4f5f8f', look.stress));
  }
  // its fruit hangs from root tips deep in the clay (30-58 cm): pale beads from the leaf stage,
  // swelling and turning violet as it ripens, glowing when ready to dig
  if (g >= 0.45) {
    const deepY = y + 40 * PX_PER_CM;
    const swell = Math.min(1, (g - 0.45) / 0.55);
    const ripe = g >= 1;
    for (let i = 0; i < 5; i += 1) {
      const bx = x - 14 + i * 7;
      const by = deepY + ((i * 11) % 22) - 8;
      ctx.strokeStyle = 'rgba(240,227,196,0.8)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.quadraticCurveTo(bx, (y + by) / 2, bx, by); ctx.stroke();
      if (ripe || swell > 0.5) { ctx.fillStyle = `rgba(160,140,255,${ripe ? 0.4 : 0.2})`; ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill(); }
      roundFruit(ctx, bx, by, 2 + 2.5 * swell, ripe ? crop.colors[0] : swell > 0.5 ? '#7d72d6' : '#b8b0dc');
    }
  }
}
