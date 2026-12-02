// The heart of Underloam: overnight, water sinks one layer down. The deep clay drains to the water
// table first, then the subsoil passes into the clay, then the topsoil into the subsoil, so water
// poured today reaches the subsoil by dawn and the deep clay the night after.
import { LAYERS } from './soil-layers.js';

/** Share of a layer's spare water that moves down in one night, before worms. */
const SINK_RATE = [0.55, 0.42, 0.2];

/**
 * Move water down through one plot's layers for one night. `worms` speeds the sinking (their burrows
 * are drains). Returns the millimetres that moved: topToSub, subToDeep and drained.
 */
export function sinkWaterOvernight(soil, worms = soil.worms) {
  const boost = 1 + 0.05 * Math.min(6, worms);
  const spare = (i) => Math.max(0, soil.water[i] - LAYERS[i].cap * LAYERS[i].keep);
  const room = (i) => Math.max(0, LAYERS[i].cap - soil.water[i]);

  const drained = spare(2) * SINK_RATE[2] * boost;
  soil.water[2] -= drained;

  const subToDeep = Math.min(room(2), spare(1) * SINK_RATE[1] * boost);
  soil.water[1] -= subToDeep;
  soil.water[2] += subToDeep;

  const topToSub = Math.min(room(1), spare(0) * SINK_RATE[0] * boost);
  soil.water[0] -= topToSub;
  soil.water[1] += topToSub;

  return { topToSub, subToDeep, drained };
}

/** Millimetres the topsoil will pass to the subsoil tonight, before worms: what the screen promises. */
export function sinksTonightMm(soil) {
  return Math.max(0, soil.water[0] - LAYERS[0].cap * LAYERS[0].keep) * SINK_RATE[0];
}
