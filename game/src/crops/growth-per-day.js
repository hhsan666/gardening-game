// One number for "how fast is this crop growing today", built from every system that touches it:
// water in its root zone, the season, the soil's fertility, its neighbours, its pests and the weather.
// The same breakdown feeds the night's growth and the explanation cards, so what you read is what grows.
import { cropById } from '../data/crops-catalog.js';
import { seasonGrowthFactor } from '../data/seasons.js';
import { fertilityFactor } from '../soil/fertility.js';
import { rootDepthCm } from '../roots/root-depth.js';
import { rootZoneMoisture } from '../roots/roots-drink-where-they-reach.js';
import { waterGrowthFactor } from './water-response.js';
import { rotationEffect } from '../soil/crop-rotation.js';

export function growthBreakdown(plot, { season, weather, neighbourGrowth = 1 }) {
  const plant = plot.plant;
  const crop = cropById(plant.id);
  const depth = rootDepthCm(crop, plant.growth);
  const zone = rootZoneMoisture(plot.soil, depth);
  const water = waterGrowthFactor(crop, zone);
  const seasonF = seasonGrowthFactor(crop, season);
  const fert = fertilityFactor(plot.soil);
  const pests = (plant.aphids ? 0.7 : 1) * (plant.slug ? 0.8 : 1) * (plot.soil.grubs > 0 && crop.kind === 'root' ? 0.75 : 1);
  const heatLover = crop.tags.includes('sunlover');
  const weatherF = weather.id === 'heat' ? (heatLover ? 1.1 : 0.8) : weather.id === 'cloud' ? (heatLover ? 0.9 : 1) : 1;
  const regrowing = plant.picks > 0 && crop.regrow > 0;
  const base = regrowing ? 0.3 / crop.regrow : 1 / crop.days;
  const rotation = rotationEffect(plot.soil, crop);
  const rate = base * water * seasonF * fert * neighbourGrowth * pests * weatherF * rotation.factor;
  return { crop, depth, zone, rate, rotationNote: rotation.note, factors: { water, season: seasonF, fert, neighbours: neighbourGrowth, pests, weather: weatherF, rotation: rotation.factor } };
}
