// The thin bar along the top: the season's calendar (twelve days, today ringed, the weather known
// so far and three days ahead, frosts flagged), the clock and purse, and the size of the game.
import { SEASONS, DAYS_PER_SEASON } from '../data/seasons.js';
import { CROPS } from '../data/crops-catalog.js';
import { ORDERS } from '../data/orders-catalog.js';
import { formatClock } from '../core/day-clock.js';
import { nextOrder } from '../market/orders.js';
import { cropById } from '../data/crops-catalog.js';
import { weatherIcon } from './icons.js';
import { ripeningForecast } from '../calendar/ripening-forecast.js';
import { drawPortrait } from '../render/portraits.js';
import { text, SERIF, SANS } from '../render/text.js';
import { PAL } from '../render/palette.js';

export const TOP_H = 40;

export function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(243,233,210,0.96)';
  ctx.fillRect(0, 0, 1024, TOP_H);
  ctx.fillStyle = PAL.inkSoft;
  ctx.fillRect(0, TOP_H, 1024, 1.5);

  const season = SEASONS[state.season];
  text(ctx, season.name.toUpperCase(), 10, 22, { size: 18, weight: 'bold', font: SERIF, color: PAL.terracotta });
  text(ctx, `CALENDAR ${state.day}/${DAYS_PER_SEASON}`, 10, 35, { size: 9.5, weight: 'bold', color: PAL.inkSoft, font: SANS, maxWidth: 108 });

  // the calendar strip
  const x0 = 124;
  const cw = 25;
  for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
    const x = x0 + (d - 1) * cw;
    const isToday = d === state.day;
    const known = d <= state.day + 3;
    ctx.fillStyle = isToday ? '#fff8e4' : d < state.day ? '#e6dabd' : '#f6efdc';
    ctx.fillRect(x, 4, cw - 2, 32);
    if (isToday) {
      ctx.strokeStyle = PAL.terracotta;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x - 0.5, 3.5, cw - 1, 33);
    }
    text(ctx, String(d), x + (cw - 2) / 2, 13, { size: 9, weight: 'bold', align: 'center', color: d < state.day ? '#9a8a70' : PAL.ink, font: SANS });
    const w = state.weatherDays[d - 1];
    weatherIcon(ctx, known ? w : '?', x + (cw - 2) / 2, 26, 0.85);
    if (known && (w === 'frost' || w === 'snow')) { ctx.fillStyle = '#5aa0d8'; ctx.fillRect(x, 33, cw - 2, 3); }
  }
  // ripening forecast: a dot in the colour of each crop on the day it should be ready to pick
  const byDay = new Map();
  for (const f of ripeningForecast(state)) {
    if (!Number.isFinite(f.day)) continue;
    if (!byDay.has(f.day)) byDay.set(f.day, []);
    byDay.get(f.day).push(f.color);
  }
  for (const [day, colors] of byDay) {
    const x = x0 + (day - 1) * cw;
    colors.slice(0, 4).forEach((c, k) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x + 5 + k * 5.5, 37.5, 2.6, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  // clock, coins and today's weather word
  const cx = x0 + DAYS_PER_SEASON * cw + 10;
  text(ctx, formatClock(state.minutes), cx, 18, { size: 15, weight: 'bold', font: SERIF });
  text(ctx, `${state.coins} coins`, cx, 33, { size: 11, weight: 'bold', color: '#8a6a1a', font: SANS });

  // the next order from the village
  const order = nextOrder(state);
  if (order) {
    drawPortrait(ctx, order.who, cx + 86, 20, 14);
    const ox = cx + 104;
    text(ctx, `ORDER · day ${order.by}`, ox, 16, { size: 9, weight: 'bold', color: PAL.inkSoft, font: SANS });
    text(ctx, `${order.person.name.split(' ')[0]}: ${order.have}/${order.qty} ${cropById(order.crop).name}`, ox, 31, { size: 11.5, weight: 'bold', color: order.have >= order.qty ? PAL.good : PAL.ink, font: SANS });
  }
  // the scale of the game
  const scale = `${CROPS.length} CROPS · 4 SEASONS · 3 SOIL LAYERS · ${ORDERS.length} ORDERS`;
  text(ctx, scale, 1014, 25, { size: 11.5, weight: 'bold', align: 'right', color: PAL.inkSoft, font: SANS });
}
