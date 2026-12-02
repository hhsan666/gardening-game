// Bees: a plant in flower (marigold, sunflower, basil, runner beans) brings bees to its bed, and any
// fruiting crop within two plots of it sets one more fruit at each picking. Flowers -> bees -> fruit.
import { cropById } from '../data/crops-catalog.js';

const BEE_FLOWERS = new Set(['marigold', 'sunflower', 'basil', 'beans', 'strawberry']);
const FRUITING = new Set(['tomato', 'pepper', 'aubergine', 'cucumber', 'courgette', 'pumpkin', 'strawberry', 'beans', 'peas']);

/** The flowering plant that sends bees to plot i, or null. */
export function beeSource(plots, i) {
  const me = plots[i];
  if (!me.plant || me.plant.dead || !FRUITING.has(me.plant.id)) return null;
  let best = null;
  for (let d = 1; d <= 2; d += 1) {
    for (const j of [i - d, i + d]) {
      const p = plots[j];
      if (!p || p.bed !== me.bed || !p.plant || p.plant.dead) continue;
      if (BEE_FLOWERS.has(p.plant.id) && p.plant.growth >= 0.7 && !best) best = cropById(p.plant.id).name;
    }
  }
  return best;
}

/** Extra fruit at a picking thanks to bees: 1 or 0. */
export function pollinationBonus(plots, i) {
  return beeSource(plots, i) ? 1 : 0;
}
