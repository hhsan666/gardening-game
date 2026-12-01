// The bedtime choice when tomorrow brings danger: three options, each with its cost and its risk.
// Placed up in the sky so the beds stay in view.
import { text, panel, roundRect, SANS, SERIF } from '../render/text.js';
import { PAL } from '../render/palette.js';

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
    text(ctx, `${o.cost} · ${o.risk}`, x + 50, yy + 28, { size: 10.5, color: PAL.inkSoft, font: SANS });
    if (enabled) buttons.add(x + 14, yy, w - 28, 33, () => onPick(i + 1), o.key);
  });
}
