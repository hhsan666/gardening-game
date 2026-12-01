// Drawing parts every plant shares: leaves, stems, petals, round fruit and the gentle sway.
export function leaf(ctx, x, y, ang, len, wid, fill, vein = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  if (vein) {
    ctx.strokeStyle = vein;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(len * 0.88, 0);
    ctx.stroke();
  }
  ctx.restore();
}

/** A rounded, ruffled leaf (lettuce, kale): a fan of overlapping circles along its length. */
export function ruffledLeaf(ctx, x, y, ang, len, wid, fill, edge) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = fill;
  const n = 6;
  for (let k = 1; k <= n; k += 1) {
    const f = k / n;
    ctx.beginPath();
    ctx.arc(len * f * 0.92, 0, wid * Math.sin(Math.PI * Math.min(0.95, f * 0.9 + 0.1)), 0, Math.PI * 2);
    ctx.fill();
  }
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(len * 0.9, 0);
    ctx.stroke();
  }
  ctx.restore();
}

export function stem(ctx, x0, y0, x1, y1, width, color, bend = 0) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2, x1, y1);
  ctx.stroke();
}

export function flower(ctx, x, y, r, petal, centre, petals = 5) {
  ctx.fillStyle = petal;
  for (let k = 0; k < petals; k += 1) {
    const a = (k / petals) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.62, r * 0.38, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centre;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
}

/** A glossy round fruit with a highlight (tomatoes, berries, peas in the pod). */
export function roundFruit(ctx, x, y, r, fill, shine = 'rgba(255,255,255,0.45)') {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shine;
  ctx.beginPath();
  ctx.ellipse(x - r * 0.35, y - r * 0.38, r * 0.32, r * 0.22, -0.6, 0, Math.PI * 2);
  ctx.fill();
}

/** How big a plant is drawn at growth g: small seedlings, then filling out. */
export function sizeAt(g) {
  const s = Math.max(0, Math.min(1, g));
  return 0.3 + 0.7 * (s * s * (3 - 2 * s));
}

/** A slow sway angle for leaves at x, time t. */
export function sway(t, x, amount = 0.05) {
  return Math.sin(t * 1.7 + x * 0.05) * amount;
}

/** Leaf colour faded toward straw by stress (0 healthy .. 1 parched). */
export function stressed(color, stress) {
  if (stress <= 0) return color;
  const p = parseInt(color.slice(1), 16);
  const q = 0xb9a25a;
  const ch = (sh) => Math.round(((p >> sh) & 255) * (1 - stress) + ((q >> sh) & 255) * stress);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}
