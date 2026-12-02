// The bedtime choice when tomorrow brings danger: three options, each with its cost and its risk.
// Placed up in the sky so the beds stay in view.
import { text, panel, roundRect, SANS, SERIF } from '../render/text.js';
import { PAL } from '../render/palette.js';
import { itemIcon, weatherIcon } from './icons.js'; // the shed's straw, the weather's own icon

export function drawChoicePanel(ctx, choice, buttons, onPick) {
  const x = 14;
  const y = 132;
  const w = 500;
  panel(ctx, x, y, w, 154, { fill: 'rgba(251,246,234,0.97)' });
  ctx.fillStyle = choice.kind === 'frost' ? '#5aa0d8' : choice.kind === 'storm' ? '#5f6874' : '#e8602a';
  ctx.fillRect(x, y, 6, 154);
  text(ctx, choice.title, x + 16, y + 24, { size: 14.5, weight: 'bold', font: SERIF, color: PAL.ink, maxWidth: w - 30 });
  choice.options.forEach((o, i) => {
    const yy = y + 36 + i * 38;
    const enabled = o.ok !== false;
    ctx.fillStyle = enabled ? '#efe2c2' : '#e2dccd';
    roundRect(ctx, x + 14, yy, w - 28, 33, 5);
    ctx.fill();
    ctx.fillStyle = enabled ? PAL.terracotta : '#a89c86';
    roundRect(ctx, x + 20, yy + 6, 22, 21, 4);
    ctx.fill();
    text(ctx, o.key, x + 31, yy + 21, { size: 13, weight: 'bold', align: 'center', color: '#fff', font: SANS });
    text(ctx, o.label, x + 50, yy + 15, { size: 12.5, weight: 'bold', color: enabled ? PAL.ink : '#8a806e', font: SANS });
    text(ctx, `${o.cost} · ${o.risk}`, x + 50, yy + 28, { size: 10.5, color: PAL.inkSoft, font: SANS, maxWidth: w - 130 });
    drawOptionPicture(ctx, choice.kind, o.label, x + w - 46, yy + 17, enabled);
    if (enabled) buttons.add(x + 14, yy, w - 28, 33, () => onPick(i + 1), o.key);
  });
}

/** A small picture of what an option does: the fleece, the straw, a stake, a basket, a soaking, or the weather itself. */
function drawOptionPicture(ctx, kind, label, x, y, enabled) {
  ctx.save();
  ctx.globalAlpha = enabled ? 1 : 0.45;
  ctx.fillStyle = '#f7efdc';
  ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
  const l = label.toLowerCase();
  if (l.includes('fleece')) {
    // a seedling under a hoop of fleece
    ctx.fillStyle = '#5f9a4a';
    ctx.beginPath(); ctx.ellipse(x - 3, y + 4, 3.5, 2, -0.6, 0, Math.PI * 2); ctx.ellipse(x + 3, y + 4, 3.5, 2, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(226,238,250,0.75)';
    ctx.strokeStyle = '#6f93b0';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - 11, y + 8); ctx.quadraticCurveTo(x, y - 15, x + 11, y + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  else if (l.includes('straw') || l.includes('mulch')) itemIcon(ctx, 'mulch', x, y);
  else if (l.includes('stake')) {
    ctx.fillStyle = '#8a6a44'; ctx.fillRect(x - 1.5, y - 10, 3, 20);
    ctx.strokeStyle = '#5f9a4a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 7, y - 9); ctx.quadraticCurveTo(x - 6, y - 3, x + 7, y + 2); ctx.stroke();
  } else if (l.includes('pick')) {
    ctx.fillStyle = '#a8763e';
    ctx.beginPath(); ctx.moveTo(x - 9, y - 1); ctx.lineTo(x + 9, y - 1); ctx.lineTo(x + 6, y + 8); ctx.lineTo(x - 6, y + 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a5428'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y - 1, 7, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#e2483a';
    ctx.beginPath(); ctx.arc(x - 3, y - 2, 2.6, 0, Math.PI * 2); ctx.arc(x + 3, y - 3, 2.6, 0, Math.PI * 2); ctx.fill();
  } else if (l.includes('soak')) {
    ctx.fillStyle = '#3f8fd0';
    ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.quadraticCurveTo(x + 8, y + 1, x, y + 8); ctx.quadraticCurveTo(x - 8, y + 1, x, y - 10); ctx.fill();
  } else weatherIcon(ctx, kind, x, y, 1.1);
  ctx.restore();
}
