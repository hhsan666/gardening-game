// Stall prices. A crop sells for its base price in its own season and 40% more out of it (nobody
// else has any); every unit sold today knocks 6% off tomorrow's price for that crop, which then
// recovers by a third each night. Frost-sweetened parsnips fetch 20% more in winter.
import { cropById } from '../data/crops-catalog.js';

export function unitPrice(state, cropId) {
  const crop = cropById(cropId);
  const inSeason = crop.seasons.includes(state.season);
  const glut = 1 - Math.min(0.6, state.saturation[cropId] ?? 0);
  const sweet = cropId === 'parsnip' && state.season === 3 ? 1.2 : 1;
  return Math.max(1, Math.round(crop.price * (inSeason ? 1 : 1.4) * glut * sweet));
}

/** Overnight the glut eases by a third. */
export function easeGlutOvernight(state) {
  for (const id of Object.keys(state.saturation)) {
    state.saturation[id] *= 0.66;
    if (state.saturation[id] < 0.01) delete state.saturation[id];
  }
}

/** Price trend for the market board: today, and what one more sale would leave it at. */
export function priceAfterSales(state, cropId, units) {
  const was = state.saturation[cropId] ?? 0;
  state.saturation[cropId] = was + 0.06 * units;
  const after = unitPrice(state, cropId);
  state.saturation[cropId] = was;
  return after;
}
