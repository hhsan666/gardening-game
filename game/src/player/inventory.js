// Seed packets, the harvest basket and the shed's items. Counts never go below zero.
import { CROPS } from '../data/crops-catalog.js';

export function addTo(bag, id, n = 1) {
  bag[id] = (bag[id] ?? 0) + n;
}

export function takeFrom(bag, id, n = 1) {
  if ((bag[id] ?? 0) < n) return false;
  bag[id] -= n;
  if (bag[id] === 0) delete bag[id];
  return true;
}

/** Seed packets in catalogue order, for the bottom bar. */
export function seedList(state) {
  return CROPS.filter((c) => (state.seeds[c.id] ?? 0) > 0).map((c) => ({ crop: c, n: state.seeds[c.id] }));
}

/** Harvest in the basket, in catalogue order. */
export function basketList(state) {
  return CROPS.filter((c) => (state.basket[c.id] ?? 0) > 0).map((c) => ({ crop: c, n: state.basket[c.id] }));
}

/** Move the selected packet forward or back through the packets you hold. */
export function cycleSeed(state, dir) {
  const list = seedList(state);
  if (list.length === 0) { state.selectedSeed = null; return; }
  const at = Math.max(0, list.findIndex((s) => s.crop.id === state.selectedSeed));
  state.selectedSeed = list[(at + dir + list.length) % list.length].crop.id;
}
