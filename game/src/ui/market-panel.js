// Ferris's stall: sell from the basket at today's price (the price after the sale is shown, so a
// glut is visible), and buy seed with a verdict for sowing it today.
import { basketList } from '../player/inventory.js';
import { unitPrice, priceAfterSales } from '../market/prices.js';
import { sellCrop, buySeed } from '../market/stall.js';
import { sowingAdvice } from '../calendar/planting-windows.js';
import { cropPortrait } from './icons.js';
import { text, panel, roundRect, SANS, SERIF } from '../render/text.js';
import { PAL } from '../render/palette.js';

function button(ctx, buttons, x, y, w, h, label, onClick, enabled = true) {
  ctx.fillStyle = enabled ? PAL.terracotta : '#b8ab92';
  roundRect(ctx, x, y, w, h, 4);
  ctx.fill();
  text(ctx, label, x + w / 2, y + h / 2 + 4, { size: 10.5, weight: 'bold', align: 'center', color: '#fff8ec', font: SANS });
  if (enabled) buttons.add(x, y, w, h, onClick);
}

export function drawMarketPanel(ctx, state, buttons, onDone) {
  const x = 150;
  const y = 136;
  panel(ctx, x, y, 724, 300, { fill: PAL.paper });
  text(ctx, "FERRIS'S STALL", x + 18, y + 30, { size: 20, weight: 'bold', font: SERIF, color: PAL.terracotta });
  text(ctx, 'Prices drop 6% for every unit sold today and recover overnight.', x + 200, y + 28, { size: 11, color: PAL.inkSoft });
  // selling
  text(ctx, 'SELL FROM THE BASKET', x + 18, y + 56, { size: 10, weight: 'bold', color: PAL.inkSoft });
  const basket = basketList(state).slice(0, 6);
  basket.forEach((b, i) => {
    const yy = y + 66 + i * 36;
    cropPortrait(ctx, b.crop.id, x + 34, yy + 30, 28);
    text(ctx, `${b.crop.name} ×${b.n}`, x + 58, yy + 16, { size: 12.5, weight: 'bold' });
    const now = unitPrice(state, b.crop.id);
    text(ctx, `${now} each → ${priceAfterSales(state, b.crop.id, 1)} after`, x + 58, yy + 30, { size: 10.5, color: PAL.inkSoft });
    button(ctx, buttons, x + 222, yy + 6, 52, 22, 'Sell 1', () => sellCrop(state, b.crop.id, 1));
    button(ctx, buttons, x + 280, yy + 6, 60, 22, 'Sell all', () => sellCrop(state, b.crop.id, b.n));
  });
  if (basket.length === 0) text(ctx, 'The basket is empty.', x + 18, y + 84, { size: 12, color: PAL.inkSoft });
  // buying seed
  text(ctx, 'SEED RACK — WHAT TO SOW TODAY', x + 372, y + 56, { size: 10, weight: 'bold', color: PAL.inkSoft });
  const advice = sowingAdvice(state.season, state.day).slice(0, 7);
  advice.forEach((a, i) => {
    const yy = y + 64 + i * 31;
    const col = a.verdict === 'best' ? PAL.good : a.verdict === 'ok' ? PAL.warn : PAL.bad;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(x + 378, yy + 13, 4, 0, Math.PI * 2); ctx.fill();
    text(ctx, a.crop.name, x + 388, yy + 13, { size: 12, weight: 'bold' });
    text(ctx, `${a.verdict} · ripe in ~${a.daysNeeded} d · ${a.crop.seed}c`, x + 388, yy + 25, { size: 9.5, color: PAL.inkSoft });
    button(ctx, buttons, x + 640, yy + 4, 66, 20, 'Buy', () => buySeed(state, a.crop.id), state.coins >= a.crop.seed);
  });
  button(ctx, buttons, x + 610, y + 268, 96, 24, 'Close (M)', onDone);
}
