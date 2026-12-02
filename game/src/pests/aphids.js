// Aphids: greenfly that settle on soft growth in warm, dry spells. Marigolds beside a plot halve
// the chance; a ladybird house halves it again. They slow growth 30% until brushed off.
import { cropById } from '../data/crops-catalog.js';

const APHID_PRONE = new Set(['lettuce', 'cabbage', 'kale', 'peas', 'beans', 'tomato', 'pepper', 'aubergine', 'basil', 'spinach']);

export function rollAphids(plot, rng, { season, weather, companion, guard = 1 }) {
  const plant = plot.plant;
  if (!plant || plant.dead || plant.aphids || !APHID_PRONE.has(plant.id)) return null;
  const warm = season === 1 ? 2 : season === 3 ? 0.2 : 1;
  const dry = weather.rain > 0 ? 0.6 : 1.3;
  const p = 0.07 * warm * dry * companion.aphids * guard;
  if (!rng.chance(p)) return null;
  plant.aphids = true;
  return { pest: 'aphids', crop: cropById(plant.id).name, chance: p };
}
