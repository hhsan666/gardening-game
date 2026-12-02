// Fruiting crops: a staked tomato with trusses going green to red, a glossy pepper turning orange,
// an aubergine with violet flowers and dark teardrops, and a sprawling courgette with yellow trumpets.
import { leaf, stem, flower, roundFruit, sizeAt, sway, stressed } from './plant-parts.js';

function stake(ctx, x, y, h) {
  ctx.fillStyle = '#b48a55';
  ctx.fillRect(x + 7, y - h, 3, h + 6);
}

function compoundLeaves(ctx, x, y, h, k, color, t, look, n) {
  for (let i = 0; i < n; i += 1) {
    const f = (i + 0.6) / n;
    const side = i % 2 ? 1 : -1;
    const a = (side > 0 ? -0.35 : Math.PI + 0.35) + sway(t, x + i * 7, 0.07) + look.droop * side * 0.9;
    const bx = x;
    const by = y - h * f;
    const len = 26 * k;
    stem(ctx, bx, by, bx + Math.cos(a) * len, by + Math.sin(a) * len, 1.6, color);
    for (let j = 1; j <= 3; j += 1) {
      const px = bx + Math.cos(a) * len * (j / 3.2);
      const py = by + Math.sin(a) * len * (j / 3.2);
      leaf(ctx, px, py, a - 0.8, 11 * k, 5 * k, color, 'rgba(230,245,210,0.35)');
      leaf(ctx, px, py, a + 0.8, 11 * k, 5 * k, color, 'rgba(230,245,210,0.35)');
    }
    leaf(ctx, bx + Math.cos(a) * len, by + Math.sin(a) * len, a, 10 * k, 5 * k, color);
  }
}

export function drawTomato(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const h = 118 * k;
  stake(ctx, x, y, 124);
  stem(ctx, x, y, x + 2, y - h, 3.6, stressed('#4f8a3a', look.stress), 5);
  compoundLeaves(ctx, x, y, h, k, stressed(crop.colors[1], look.stress), t, look, Math.round(4 + 6 * k));
  if (g >= 0.7) for (let i = 0; i < 3; i += 1) flower(ctx, x + (i % 2 ? 10 : -9), y - h * (0.5 + i * 0.15), 3.5, '#f6d23c', '#d9a020');
  if (g >= 0.8) {
    const ripe = g >= 1;
    for (let tr = 0; tr < 2; tr += 1) {
      const tx = x + (tr ? 12 : -10);
      const ty = y - h * (0.32 + tr * 0.22);
      for (let i = 0; i < 3; i += 1) roundFruit(ctx, tx + (i - 1) * 6, ty + (i % 2) * 6, 5.5 * k, ripe ? crop.colors[0] : (i === 0 ? '#f29a5a' : '#9cc85a'));
    }
  }
}

export function drawPepper(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const h = 72 * k;
  stem(ctx, x, y, x, y - h, 2.6, stressed('#4a7f36', look.stress));
  for (let i = 0; i < Math.round(4 + 6 * k); i += 1) {
    const side = i % 2 ? 1 : -1;
    leaf(ctx, x, y - h * (0.2 + i * 0.08), (side > 0 ? -0.5 : Math.PI + 0.5) + sway(t, x + i * 6, 0.06) + look.droop * side, 23 * k, 8.5 * k, stressed(crop.colors[1], look.stress), 'rgba(230,250,210,0.4)');
  }
  if (g >= 0.7) for (let i = 0; i < 2; i += 1) flower(ctx, x + (i ? 8 : -8), y - h * 0.7, 3.2, '#ffffff', '#e8e0c0');
  if (g >= 0.8) {
    const ripe = g >= 1;
    for (let i = 0; i < 2; i += 1) {
      const px = x + (i ? 9 : -9);
      const py = y - h * (0.38 + i * 0.12);
      ctx.fillStyle = ripe ? (i ? crop.colors[0] : '#d8412f') : '#5f9a3a';
      ctx.beginPath();
      ctx.moveTo(px - 6 * k, py);
      ctx.quadraticCurveTo(px - 7 * k, py + 16 * k, px, py + 18 * k);
      ctx.quadraticCurveTo(px + 7 * k, py + 16 * k, px + 6 * k, py);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3f6a2a';
      ctx.fillRect(px - 1, py - 4, 2, 4);
    }
  }
}

export function drawAubergine(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const h = 78 * k;
  stem(ctx, x, y, x, y - h, 3, stressed('#5a4a6a', look.stress));
  for (let i = 0; i < Math.round(3 + 5 * k); i += 1) {
    const side = i % 2 ? 1 : -1;
    leaf(ctx, x, y - h * (0.25 + i * 0.1), (side > 0 ? -0.4 : Math.PI + 0.4) + sway(t, x + i * 8, 0.05) + look.droop * side, 26 * k, 11 * k, stressed(crop.colors[1], look.stress), 'rgba(200,180,220,0.5)');
  }
  if (g >= 0.7) for (let i = 0; i < 2; i += 1) flower(ctx, x + (i ? 9 : -8), y - h * 0.75, 4, '#b07ad1', '#f3d23c');
  if (g >= 0.8) {
    for (let i = 0; i < 2; i += 1) {
      const px = x + (i ? 10 : -9);
      const py = y - h * (0.42 + i * 0.1);
      ctx.fillStyle = g >= 1 ? crop.colors[0] : '#7a5a8a';
      ctx.beginPath();
      ctx.ellipse(px, py + 12 * k, 6.5 * k, 13 * k, i ? -0.15 : 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath(); ctx.ellipse(px - 2, py + 7 * k, 1.6, 5 * k, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4c7a3a';
      ctx.beginPath(); ctx.moveTo(px - 5, py); ctx.lineTo(px + 5, py); ctx.lineTo(px, py + 5); ctx.fill();
    }
  }
}

export function drawCourgette(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  for (let i = 0; i < 6; i += 1) {
    const a = Math.PI + 0.3 + (i / 5) * (Math.PI - 0.6) + sway(t, x + i * 5, 0.05) + look.droop * 0.4;
    const len = 34 * k;
    stem(ctx, x, y, x + Math.cos(a) * len * 0.6, y + Math.sin(a) * len * 0.6, 2, '#5f8f45');
    leaf(ctx, x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5, a, len * 0.7, 14 * k, stressed(crop.colors[0], look.stress), 'rgba(220,240,200,0.6)');
  }
  if (g >= 0.7) flower(ctx, x + 4, y - 26 * k, 6, crop.colors[1], '#e09a20', 6);
  if (g >= 0.8) {
    for (let i = 0; i < 2; i += 1) {
      ctx.fillStyle = crop.colors[0];
      ctx.beginPath();
      ctx.ellipse(x + (i ? 14 : -14), y - 6, 13 * k * (g >= 1 ? 1 : 0.7), 4.5 * k, i ? -0.15 : 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(230,240,200,0.35)';
      ctx.fillRect(x + (i ? 6 : -22), y - 8, 14 * k, 1.5);
    }
  }
}
