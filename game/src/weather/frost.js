// A hard frost kills tender crops in the open. A fleeced bed shrugs it off; a snow blanket saves
// half of them; hardy crops (kale, leeks, parsnips…) do not mind, and parsnips sweeten (+20% price).
import { cropById } from '../data/crops-catalog.js';

export function frostOvernight(plots, weather, rng) {
  const losses = [];
  if (!weather.frost) return losses;
  for (const plot of plots) {
    const plant = plot.plant;
    if (!plant || plant.dead) continue;
    const crop = cropById(plant.id);
    if (!crop.tender) continue;
    if (plot.soil.fleece) continue;
    if (weather.blanket && rng.chance(0.5)) continue;
    plant.dead = { cause: 'frost', day: null };
    losses.push({ plot: plot.index, crop: crop.name });
  }
  return losses;
}
