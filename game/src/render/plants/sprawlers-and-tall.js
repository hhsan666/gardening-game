// Low sprawlers and the tall crops: a pumpkin vine with a swelling orange fruit, strawberries
// with runners and red berries, sweetcorn with tassels and silked cobs, and a sunflower whose head
// nods when the seed is ripe.
import { leaf, stem, flower, roundFruit, sizeAt, sway, stressed } from './plant-parts.js';

export function drawPumpkin(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  stem(ctx, x - 26 * k, y - 3, x + 26 * k, y - 3, 2.5, '#5a8a3c', -6);
  for (let i = 0; i < 5; i += 1) {
    const lx = x + (i - 2) * 11 * k;
    ctx.fillStyle = stressed(i % 2 ? crop.colors[1] : '#5f9a48', look.stress);
    ctx.beginPath();
    ctx.arc(lx, y - 14 * k - (i % 2) * 6 * k + sway(t, lx, 2), 11 * k, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(210,235,190,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(lx, y - 4); ctx.lineTo(lx, y - 20 * k - (i % 2) * 6 * k); ctx.stroke();
  }
  if (g >= 0.7 && g < 1) flower(ctx, x + 10, y - 28 * k, 5.5, '#f6c23c', '#e08a20', 5);
  if (g >= 0.8) {
    const r = g >= 1 ? 19 : 9;
    const px = x + 2;
    const py = y - r + 2;
    ctx.fillStyle = g >= 1 ? crop.colors[0] : '#8fb05a';
    for (const dx of [-0.55, 0, 0.55]) { ctx.beginPath(); ctx.ellipse(px + dx * r, py, r * 0.62, r * 0.92, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = 'rgba(150,70,20,0.45)';
    ctx.lineWidth = 1.2;
    for (const dx of [-0.3, 0.3]) { ctx.beginPath(); ctx.ellipse(px + dx * r, py, r * 0.3, r * 0.9, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = '#5a6a2a';
    ctx.fillRect(px - 2, py - r - 4, 4, 6);
  }
}

export function drawStrawberry(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + (i - 2) * 0.55 + sway(t, x + i * 6, 0.05) + look.droop * 0.5 * Math.sign(i - 2);
    const len = 22 * k;
    const ex = x + Math.cos(a) * len;
    const ey = y + Math.sin(a) * len;
    stem(ctx, x, y, ex, ey, 1.3, '#6a8f45');
    for (const da of [-0.6, 0, 0.6]) leaf(ctx, ex, ey, a + da, 8 * k, 4 * k, stressed(crop.colors[1], look.stress), 'rgba(220,240,200,0.5)');
  }
  if (g >= 0.7) flower(ctx, x - 10, y - 14 * k, 3.5, '#ffffff', '#f2c840');
  if (g >= 0.85) {
    for (let i = 0; i < 3; i += 1) {
      const bx = x - 12 + i * 12;
      const by = y - 4;
      ctx.fillStyle = g >= 1 ? crop.colors[0] : '#e9e2a0';
      ctx.beginPath();
      ctx.moveTo(bx - 4.5, by - 4);
      ctx.quadraticCurveTo(bx, by - 7, bx + 4.5, by - 4);
      ctx.quadraticCurveTo(bx + 3, by + 5, bx, by + 6);
      ctx.quadraticCurveTo(bx - 3, by + 5, bx - 4.5, by - 4);
      ctx.fill();
      ctx.fillStyle = '#f6e7a0';
      ctx.fillRect(bx - 1, by - 1, 1, 1);
      ctx.fillRect(bx + 1.5, by + 2, 1, 1);
      ctx.fillStyle = '#4f8f3a';
      ctx.fillRect(bx - 3, by - 6, 6, 2);
    }
  }
}

export function drawCorn(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const h = 170 * k;
  stem(ctx, x, y, x + 2, y - h, 4 * k + 1, stressed('#7fa34a', look.stress), 3);
  const n = Math.round(4 + 6 * k);
  for (let i = 0; i < n; i += 1) {
    const f = (i + 0.5) / n;
    const side = i % 2 ? 1 : -1;
    const a = (side > 0 ? -0.75 : Math.PI + 0.75) + sway(t, x + i * 11, 0.08) + look.droop * side;
    ctx.strokeStyle = stressed(crop.colors[1], look.stress);
    ctx.lineWidth = 4 * k;
    ctx.beginPath();
    ctx.moveTo(x, y - h * f);
    ctx.quadraticCurveTo(x + Math.cos(a) * 26 * k, y - h * f + Math.sin(a) * 26 * k, x + Math.cos(a) * 40 * k, y - h * f + 14 * k);
    ctx.stroke();
  }
  if (g >= 0.7) {
    ctx.strokeStyle = '#d9c06a';
    ctx.lineWidth = 1.5;
    for (let i = -2; i <= 2; i += 1) { ctx.beginPath(); ctx.moveTo(x + 2, y - h); ctx.lineTo(x + 2 + i * 5, y - h - 14); ctx.stroke(); }
  }
  if (g >= 0.8) {
    for (let i = 0; i < 2; i += 1) {
      const cx = x + (i ? 8 : -6);
      const cy = y - h * (0.45 + i * 0.12);
      ctx.fillStyle = '#8fbf5a';
      ctx.beginPath(); ctx.ellipse(cx, cy, 6, 16, i ? 0.25 : -0.25, 0, Math.PI * 2); ctx.fill();
      if (g >= 1) {
        ctx.fillStyle = crop.colors[0];
        ctx.beginPath(); ctx.ellipse(cx + (i ? 2 : -2), cy - 3, 4, 11, i ? 0.25 : -0.25, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#b5652a';
      ctx.beginPath(); ctx.moveTo(cx, cy - 15); ctx.lineTo(cx + (i ? 6 : -6), cy - 24); ctx.stroke();
    }
  }
}

export function drawSunflower(ctx, crop, g, x, y, t, look) {
  const k = sizeAt(g);
  const h = 176 * k;
  stem(ctx, x, y, x - 2, y - h, 4.5 * k + 1, stressed('#6f9a3e', look.stress), -4);
  for (let i = 0; i < Math.round(3 + 5 * k); i += 1) {
    const side = i % 2 ? 1 : -1;
    leaf(ctx, x, y - h * (0.15 + i * 0.1), (side > 0 ? -0.15 : Math.PI + 0.15) + sway(t, x + i * 9, 0.06) + look.droop * side, 24 * k, 12 * k, stressed('#5f9a3e', look.stress), 'rgba(230,240,200,0.5)');
  }
  if (g >= 0.6) {
    const nod = g >= 1 ? 0.5 : 0;
    const r = g >= 0.7 ? 18 * k : 8 * k;
    const hx = x - 2 + nod * 8;
    const hy = y - h + nod * 6;
    if (g >= 0.7) {
      ctx.fillStyle = crop.colors[0];
      for (let p = 0; p < 16; p += 1) {
        const a = (p / 16) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(hx + Math.cos(a) * r * 1.15, hy + Math.sin(a) * r * 1.15, r * 0.5, r * 0.2, a, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = g >= 0.7 ? crop.colors[1] : '#7fa34a';
    ctx.beginPath(); ctx.arc(hx, hy, r * 0.85, 0, Math.PI * 2); ctx.fill();
    if (g >= 1) { ctx.fillStyle = 'rgba(240,220,160,0.5)'; for (let s = 0; s < 10; s += 1) ctx.fillRect(hx - r * 0.5 + (s % 4) * r * 0.3, hy - r * 0.4 + Math.floor(s / 4) * r * 0.3, 1.6, 1.6); }
    roundFruit(ctx, hx, hy, 0.1, 'transparent');
  }
}
