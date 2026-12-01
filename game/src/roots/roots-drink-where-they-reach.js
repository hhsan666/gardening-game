// A crop drinks only from the layers its roots reach, in proportion to how much of each it fills.
// Water below its roots does it no good tonight; water above the wilting point (10%) is drinkable.
import { LAYERS, moistureOf } from '../soil/soil-layers.js';
import { layerReach } from './root-depth.js';

/** The root zone's moisture (0..1): the reached layers' moisture, weighted by reach. */
export function rootZoneMoisture(soil, depthCm) {
  const reach = layerReach(depthCm);
  const total = reach.reduce((a, b) => a + b, 0) || 1;
  return reach.reduce((sum, r, i) => sum + r * moistureOf(soil, i), 0) / total;
}

/**
 * Drink `needMm` from the reached layers. A neighbour with deep roots may share the deep clay
 * (`deepShare` 0..1 of it is theirs). Returns the millimetres taken per layer and the share supplied.
 */
export function drinkFromReachedLayers(soil, depthCm, needMm, { deepShare = 0 } = {}) {
  const reach = layerReach(depthCm);
  const total = reach.reduce((a, b) => a + b, 0) || 1;
  const taken = [0, 0, 0];
  let supplied = 0;
  reach.forEach((r, i) => {
    if (r <= 0) return;
    const wilting = LAYERS[i].cap * 0.1;
    let available = Math.max(0, soil.water[i] - wilting);
    if (i === 2) available *= 1 - deepShare;
    const want = (needMm * r) / total;
    const take = Math.min(available, want);
    soil.water[i] -= take;
    taken[i] = take;
    supplied += take;
  });
  return { taken, supplied, share: needMm > 0 ? supplied / needMm : 1 };
}
