// Picking a ripe crop. Healthy plants give their full yield; stressed or over-ripe ones give less.
// Crops that crop again (tomatoes, lettuce, beans…) drop back to flowering and fruit again later.
import { cropById } from '../data/crops-catalog.js';

export function harvestPlant(plot) {
  const plant = plot.plant;
  const crop = cropById(plant.id);
  const quality = Math.max(0.34, plant.health / 100) * (plant.readyDays >= 3 ? 0.6 : 1);
  const units = Math.max(1, Math.round(crop.yield * quality));
  const result = { cropId: crop.id, units, kg: units * crop.kg, again: crop.regrow > 0 };
  if (crop.regrow > 0) {
    plant.growth = 0.7;
    plant.picks += 1;
    plant.readyDays = 0;
  } else {
    plot.plant = null;
  }
  return result;
}
