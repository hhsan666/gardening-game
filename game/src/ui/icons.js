// Small icons drawn in code: weather, shed items, and a crop's mini portrait for packets and the basket.
import { cropById } from '../data/crops-catalog.js';
import { drawCropAt } from '../render/plants/draw-plant.js';

export function weatherIcon(ctx, id, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const cloud = (c) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(-4, 1, 5, 0, Math.PI * 2);
    ctx.arc(2, -1, 6, 0, Math.PI * 2);
    ctx.arc(7, 2, 4, 0, Math.PI * 2);
    ctx.fill();
  };
  if (id === 'sun' || id === 'heat') {
    ctx.fillStyle = id === 'heat' ? '#e8602a' : '#f2b632';
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 1.6;
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 7, Math.sin(a) * 7); ctx.lineTo(Math.cos(a) * 9.5, Math.sin(a) * 9.5); ctx.stroke();
    }
  } else if (id === 'cloud') {
    cloud('#9aa4ae');
  } else if (id === 'rain' || id === 'storm') {
    cloud(id === 'storm' ? '#5f6874' : '#8a96a2');
    ctx.strokeStyle = '#3d86b8';
    ctx.lineWidth = 1.5;
    for (let k = -1; k <= 1; k += 1) { ctx.beginPath(); ctx.moveTo(k * 4, 6); ctx.lineTo(k * 4 - 2, 11); ctx.stroke(); }
    if (id === 'storm') { ctx.fillStyle = '#f2c23a'; ctx.beginPath(); ctx.moveTo(1, 3); ctx.lineTo(-3, 10); ctx.lineTo(1, 9); ctx.lineTo(-1, 14); ctx.lineTo(5, 6); ctx.lineTo(1, 7); ctx.fill(); }
  } else if (id === 'frost' || id === 'snow') {
    ctx.strokeStyle = id === 'frost' ? '#5aa0d8' : '#8fb2cc';
    ctx.lineWidth = 1.6;
    for (let k = 0; k < 3; k += 1) {
      const a = (k / 3) * Math.PI;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * -8, Math.sin(a) * -8); ctx.lineTo(Math.cos(a) * 8, Math.sin(a) * 8); ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#b9ab90';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', 0, 4);
  }
  ctx.restore();
}

/** A crop's ripe form, shrunk to fit a box of height h with its base at (x, y). */
export function cropPortrait(ctx, cropId, x, y, h, t = 0) {
  const crop = cropById(cropId);
  const natural = { tall: 190, vine: 130, fruit: 120 }[crop.kind] ?? 60;
  const s = Math.min(1, h / natural);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * 1.15, s * 1.15);
  drawCropAt(ctx, cropId, 1, 0, 0, t);
  ctx.restore();
}

/** A seed packet: paper with the crop's colour band and portrait. */
export function seedPacket(ctx, cropId, x, y, w, h, selected) {
  const crop = cropById(cropId);
  ctx.fillStyle = selected ? '#fff8e6' : '#efe2c2';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = crop.colors[0];
  ctx.fillRect(x, y, w, 7);
  ctx.strokeStyle = selected ? '#c0603e' : '#8a7a5a';
  ctx.lineWidth = selected ? 2.4 : 1;
  ctx.strokeRect(x, y, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 1, y + 8, w - 2, h - 9);
  ctx.clip();
  cropPortrait(ctx, cropId, x + w / 2, y + h - 4, h - 12);
  ctx.restore();
}

export function itemIcon(ctx, id, x, y) {
  if (id === 'mulch') {
    ctx.fillStyle = '#e6c46a';
    ctx.fillRect(x - 8, y - 5, 16, 10);
    ctx.strokeStyle = '#b08a3a';
    ctx.lineWidth = 1;
    for (let k = -6; k <= 6; k += 3) { ctx.beginPath(); ctx.moveTo(x + k, y - 5); ctx.lineTo(x + k + 1, y + 5); ctx.stroke(); }
  } else if (id === 'compost') {
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath(); ctx.ellipse(x, y + 2, 9, 6, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7fae58';
    ctx.fillRect(x - 3, y - 4, 2, 3);
  } else if (id === 'fleece') {
    ctx.fillStyle = 'rgba(240,246,252,0.95)';
    ctx.beginPath(); ctx.moveTo(x - 9, y + 5); ctx.quadraticCurveTo(x, y - 9, x + 9, y + 5); ctx.fill();
    ctx.strokeStyle = '#9ab4c8';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}
