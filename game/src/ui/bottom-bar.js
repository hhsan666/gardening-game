// The bottom strip, left side: seed packets (the selected one raised), the can's water, the shed's
// straw, compost and fleece, and the harvest basket with counts. Clicking a packet selects it.
import { seedList, basketList } from '../player/inventory.js';
import { seedPacket, cropPortrait, itemIcon } from './icons.js';
import { sowingVerdict } from '../calendar/planting-windows.js';
import { text, measure, SANS, roundRect } from '../render/text.js';
import { PAL } from '../render/palette.js';

export const BOTTOM_Y = 548;

export function drawBottomBar(ctx, state, buttons) {
  ctx.fillStyle = 'rgba(243,233,210,0.97)';
  ctx.fillRect(0, BOTTOM_Y, 1024, 640 - BOTTOM_Y);
  ctx.fillStyle = PAL.inkSoft;
  ctx.fillRect(0, BOTTOM_Y - 1.5, 1024, 1.5);

  // seeds
  text(ctx, 'SEED PACKETS', 10, BOTTOM_Y + 15, { size: 11, weight: 'bold', color: PAL.ink, font: SANS });
  text(ctx, 'days to ripe · sow now?', 104, BOTTOM_Y + 15, { size: 9, color: PAL.inkSoft, font: SANS });
  const seeds = seedList(state).slice(0, 8);
  seeds.forEach((s, i) => {
    const x = 10 + i * 38;
    const sel = state.selectedSeed === s.crop.id;
    const y = BOTTOM_Y + 20 - (sel ? 3 : 0);
    seedPacket(ctx, s.crop.id, x, y, 33, 37, sel);
    ctx.fillStyle = PAL.ink;
    roundRect(ctx, x + 20, y + 26, 14, 12, 3);
    ctx.fill();
    text(ctx, String(s.n), x + 27, y + 35.5, { size: 9, weight: 'bold', align: 'center', color: '#fff', font: SANS });
    text(ctx, String(i + 1), x + 4, y + 17, { size: 8, weight: 'bold', color: PAL.inkSoft, font: SANS });
    // when it pays off, and whether the season rewards sowing it now
    const v = sowingVerdict(s.crop, state.season, state.day);
    ctx.fillStyle = v.verdict === 'best' ? PAL.good : v.verdict === 'ok' ? PAL.warn : PAL.bad;
    ctx.beginPath(); ctx.arc(x + 28, y + 13, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(251,246,234,0.92)';
    roundRect(ctx, x + 1, y + 26, 18, 11, 2);
    ctx.fill();
    text(ctx, `${v.daysNeeded}d`, x + 10, y + 34.5, { size: 8.5, weight: 'bold', align: 'center', color: PAL.ink, font: SANS });
    if (buttons) buttons.add(x, y, 33, 37, () => { state.selectedSeed = s.crop.id; }, null, `seed:${s.crop.id}`);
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

  // the keys, in the bar rather than over the garden
  text(ctx, 'H help · M stall · B almanac', 322, BOTTOM_Y + 84, { size: 9.5, color: PAL.inkSoft, font: SANS });

  // the harvest basket
  text(ctx, 'HARVEST', 10, BOTTOM_Y + 72, { size: 11, weight: 'bold', color: PAL.ink, font: SANS });
  text(ctx, 'BASKET', 10, BOTTOM_Y + 85, { size: 11, weight: 'bold', color: PAL.ink, font: SANS });
  const basket = basketList(state).slice(0, 8);
  // named ("Basil ×2") when the names fit before the can, otherwise picture and count only
  const label = (b) => `${b.crop.name.split(' ')[0]} ×${b.n}`;
  const named = basket.reduce((x, b) => x + 36 + measure(ctx, label(b), 11.5, 'bold', SANS) + 6, 72) <= 316;
  let x = 72;
  for (const b of basket) {
    const words = named ? label(b) : `×${b.n}`;
    const w = 32 + measure(ctx, words, named ? 11.5 : 12.5, 'bold', SANS) + 4;
    ctx.fillStyle = 'rgba(166,124,74,0.18)';
    roundRect(ctx, x - 4, BOTTOM_Y + 60, w, 29, 5);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 3, BOTTOM_Y + 60, 30, 29);
    ctx.clip();
    cropPortrait(ctx, b.crop.id, x + 12, BOTTOM_Y + 87, 27);
    ctx.restore();
    text(ctx, words, x + 28, BOTTOM_Y + 80, { size: named ? 11.5 : 12.5, weight: 'bold', font: SANS });
    x += named ? w + 6 : 54;
  }
  if (basket.length === 0) text(ctx, 'empty — pick ripe crops to fill it', 70, BOTTOM_Y + 82, { size: 11, color: PAL.inkSoft });
}
