// Ferris's stall at the end of the path buys the harvest and sells seed.
import { cropById } from '../data/crops-catalog.js';
import { addTo, takeFrom } from '../player/inventory.js';
import { unitPrice } from './prices.js';

/** Sell up to n units, one at a time, each at the price the last sale left. */
export function sellCrop(state, cropId, n = 1) {
  let coins = 0;
  let sold = 0;
  for (let k = 0; k < n; k += 1) {
    if (!takeFrom(state.basket, cropId)) break;
    coins += unitPrice(state, cropId);
    state.saturation[cropId] = (state.saturation[cropId] ?? 0) + 0.06;
    sold += 1;
  }
  state.coins += coins;
  state.stats.coins += coins;
  state.stats.soldUnits += sold;
  return { sold, coins };
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seed) return { ok: false, why: `A packet of ${crop.name} costs ${crop.seed}` };
  state.coins -= crop.seed;
  addTo(state.seeds, cropId, 1);
  return { ok: true, crop: crop.name };
}
