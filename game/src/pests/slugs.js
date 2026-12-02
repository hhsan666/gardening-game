// Slugs come out on wet nights: the wetter the topsoil, the likelier a slug finds the leafy crops.
// This is the price of over-watering the surface — water deep instead, and the top stays dry.
import { cropById } from '../data/crops-catalog.js';
import { moistureOf } from '../soil/soil-layers.js';

const SLUG_PRONE = new Set(['lettuce', 'spinach', 'cabbage', 'kale', 'strawberry', 'basil', 'marigold']);

export function rollSlugs(plot, rng, { season, guard = 1 }) {
  const plant = plot.plant;
  if (!plant || plant.dead || plant.slug || !SLUG_PRONE.has(plant.id)) return null;
  const top = moistureOf(plot.soil, 0);
  if (top < 0.7) return null;
  const mild = season === 0 || season === 2 ? 1.3 : season === 3 ? 0.3 : 0.8;
  const p = Math.min(0.9, (top - 0.7) * 1.6 * mild * guard);
  if (!rng.chance(p)) return null;
  plant.slug = true;
  plant.health -= 25;
  plant.lastHarm = 'slugs';
  plant.growth = Math.max(0, plant.growth - 0.08);
  return { pest: 'slugs', crop: cropById(plant.id).name, chance: p, top: Math.round(top * 100) };
}
