// The bottom strip, left side: seed packets (the selected one raised), the can's water, the shed's
// straw, compost and fleece, and the harvest basket with counts. Clicking a packet selects it.
import { seedList, basketList } from '../player/inventory.js';
import { seedPacket, cropPortrait, itemIcon } from './icons.js';
import { text, SANS, roundRect } from '../render/text.js';
import { PAL } from '../render/palette.js';

export const BOTTOM_Y = 548;

export function drawBottomBar(ctx, state, buttons) {
  ctx.fillStyle = 'rgba(243,233,210,0.97)';
  ctx.fillRect(0, BOTTOM_Y, 1024, 640 - BOTTOM_Y);
  ctx.fillStyle = PAL.inkSoft;
  ctx.fillRect(0, BOTTOM_Y - 1.5, 1024, 1.5);

  // seeds
  text(ctx, 'SEEDS', 10, BOTTOM_Y + 16, { size: 10, weight: 'bold', color: PAL.inkSoft, font: SANS });
  const seeds = seedList(state).slice(0, 8);
  seeds.forEach((s, i) => {
    const x = 10 + i * 38;
    const sel = state.selectedSeed === s.crop.id;
    const y = BOTTOM_Y + 21 - (sel ? 3 : 0);
    seedPacket(ctx, s.crop.id, x, y, 33, 40, sel);
    ctx.fillStyle = PAL.ink;
    roundRect(ctx, x + 20, y + 29, 14, 12, 3);
    ctx.fill();
    text(ctx, String(s.n), x + 27, y + 38.5, { size: 9, weight: 'bold', align: 'center', color: '#fff', font: SANS });
    text(ctx, String(i + 1), x + 4, y + 17, { size: 8, weight: 'bold', color: PAL.inkSoft, font: SANS });
    if (buttons) buttons.add(x, y, 33, 40, () => { state.selectedSeed = s.crop.id; }, null, `seed:${s.crop.id}`);
  });
  if (seeds.length === 0) text(ctx, 'No seed — buy at the stall (M)', 12, BOTTOM_Y + 46, { size: 11, color: PAL.inkSoft });

  // can, items
  const cx = 322;
  text(ctx, 'CAN', cx, BOTTOM_Y + 16, { size: 10, weight: 'bold', color: PAL.inkSoft, font: SANS });
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(cx, BOTTOM_Y + 22, 14, 38);
  const lvl = state.can.water / state.can.capacity;
  ctx.fillStyle = PAL.water;
  ctx.fillRect(cx + 2, BOTTOM_Y + 24 + (1 - lvl) * 34, 10, lvl * 34);
  text(ctx, `${state.can.water}/${state.can.capacity} L`, cx + 20, BOTTOM_Y + 46, { size: 11, weight: 'bold', font: SANS });
  const items = [['mulch', 'straw'], ['compost', 'compost'], ['fleece', 'fleece']];
  items.forEach(([id, name], k) => {
    const ix = 398 + k * 34;
    itemIcon(ctx, id, ix, BOTTOM_Y + 30);
    text(ctx, `${state.items[id] ?? 0}`, ix, BOTTOM_Y + 52, { size: 11, weight: 'bold', align: 'center', font: SANS });
    text(ctx, name, ix, BOTTOM_Y + 16, { size: 8.5, align: 'center', color: PAL.inkSoft, font: SANS });
  });

  // the harvest basket
  text(ctx, 'BASKET', 10, BOTTOM_Y + 80, { size: 10, weight: 'bold', color: PAL.inkSoft, font: SANS });
  const basket = basketList(state).slice(0, 9);
  basket.forEach((b, i) => {
    const x = 62 + i * 48;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 2, BOTTOM_Y + 64, 26, 26);
    ctx.clip();
    cropPortrait(ctx, b.crop.id, x + 11, BOTTOM_Y + 88, 24);
    ctx.restore();
    text(ctx, `×${b.n}`, x + 26, BOTTOM_Y + 84, { size: 12, weight: 'bold', font: SANS });
  });
  if (basket.length === 0) text(ctx, 'empty — pick ripe crops to fill it', 62, BOTTOM_Y + 80, { size: 11, color: PAL.inkSoft });
}
