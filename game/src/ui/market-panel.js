// Ferris's stall: sell from the basket at today's price (the price after the sale is shown, so a
// glut is visible), and buy seed from a rack of every crop, each marked with whether to sow it today.
import { basketList } from '../player/inventory.js';
import { unitPrice, priceAfterSales } from '../market/prices.js';
import { sellCrop, buySeed } from '../market/stall.js';
import { sowingAdvice } from '../calendar/planting-windows.js';
import { cropPortrait } from './icons.js';
import { text, panel, roundRect, SANS, SERIF } from '../render/text.js';
import { PAL } from '../render/palette.js';

function button(ctx, buttons, x, y, w, h, label, onClick, id, enabled = true) {
  ctx.fillStyle = enabled ? PAL.terracotta : '#b8ab92';
  roundRect(ctx, x, y, w, h, 4);
  ctx.fill();
  text(ctx, label, x + w / 2, y + h / 2 + 4, { size: 10, weight: 'bold', align: 'center', color: '#fff8ec', font: SANS });
  if (enabled) buttons.add(x, y, w, h, onClick, null, id);
}

export function drawMarketPanel(ctx, state, buttons, onDone) {
  const x = 40;
  const y = 58;
  panel(ctx, x, y, 944, 476, { fill: PAL.paper });
  text(ctx, "FERRIS'S STALL", x + 18, y + 30, { size: 20, weight: 'bold', font: SERIF, color: PAL.terracotta });
  text(ctx, `${state.coins} coins · prices drop 6% for every unit sold today and recover overnight`, x + 926, y + 28, { size: 11.5, align: 'right', color: PAL.inkSoft });
  // selling
  text(ctx, 'SELL FROM THE BASKET', x + 18, y + 56, { size: 10, weight: 'bold', color: PAL.inkSoft });
  const basket = basketList(state).slice(0, 10);
  basket.forEach((b, i) => {
    const yy = y + 64 + i * 39;
    ctx.save();
    ctx.beginPath(); ctx.rect(x + 16, yy, 34, 34); ctx.clip();
    cropPortrait(ctx, b.crop.id, x + 33, yy + 33, 30);
    ctx.restore();
    text(ctx, `${b.crop.name} ×${b.n}`, x + 56, yy + 16, { size: 12.5, weight: 'bold' });
    const now = unitPrice(state, b.crop.id);
    text(ctx, `${now} each → ${priceAfterSales(state, b.crop.id, 1)} after one`, x + 56, yy + 30, { size: 10.5, color: PAL.inkSoft });
    button(ctx, buttons, x + 214, yy + 7, 48, 22, 'Sell 1', () => sellCrop(state, b.crop.id, 1), `sell1:${b.crop.id}`);
    button(ctx, buttons, x + 268, yy + 7, 58, 22, 'Sell all', () => sellCrop(state, b.crop.id, b.n), `sellall:${b.crop.id}`);
  });
  if (basket.length === 0) text(ctx, 'The basket is empty.', x + 18, y + 84, { size: 12, color: PAL.inkSoft });
  // the seed rack: every crop, best to sow today first
  text(ctx, 'SEED RACK — GREEN: SOW TODAY · AMBER: SLOW · RED: WRONG SEASON', x + 350, y + 56, { size: 10, weight: 'bold', color: PAL.inkSoft });
  const advice = sowingAdvice(state.season, state.day);
  advice.forEach((a, i) => {
    const col = Math.floor(i / 14);
    const row = i % 14;
    const bx = x + 350 + col * 196;
    const by = y + 64 + row * 28;
    ctx.fillStyle = a.verdict === 'best' ? PAL.good : a.verdict === 'ok' ? PAL.warn : PAL.bad;
    ctx.beginPath(); ctx.arc(bx + 5, by + 11, 4, 0, Math.PI * 2); ctx.fill();
    text(ctx, a.crop.name, bx + 14, by + 11, { size: 11.5, weight: 'bold', maxWidth: 110 });
    text(ctx, `~${a.daysNeeded} d · ${a.crop.seed}c · have ${state.seeds[a.crop.id] ?? 0}`, bx + 14, by + 23, { size: 9, color: PAL.inkSoft });
    button(ctx, buttons, bx + 136, by + 3, 46, 20, 'Buy', () => buySeed(state, a.crop.id), `buy:${a.crop.id}`, state.coins >= a.crop.seed);
  });
  button(ctx, buttons, x + 18, y + 440, 110, 26, 'Close (M)', onDone, 'close');
}
