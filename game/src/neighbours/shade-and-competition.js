// Tall neighbours (sweetcorn, sunflowers, runner beans) shade a plot: in summer sun-lovers grow 12%
// slower beside them, but the shaded topsoil keeps 30% more water. Deep-rooted neighbours share the
// deep clay: each takes a quarter of this plot's deep water for itself.
import { cropById } from '../data/crops-catalog.js';
import { stageIndex } from '../crops/stages.js';

export function shadeAndCompetition(plot, neighbours, season) {
  const out = { growth: 1, evap: 1, deepShare: 0, notes: [] };
  if (!plot.plant || plot.plant.dead) return out;
  const me = cropById(plot.plant.id);
  for (const n of neighbours) {
    if (!n.plant || n.plant.dead) continue;
    const other = cropById(n.plant.id);
    const big = stageIndex(n.plant.growth) >= 2;
    if (big && other.tags.includes('tall')) {
      out.evap *= 0.7;
      if (season === 1 && me.tags.includes('sunlover')) {
        out.growth *= 0.88;
        out.notes.push({ text: `${other.name} shades it: -12% growth`, good: false });
      } else {
        out.notes.push({ text: `${other.name} shade: topsoil keeps +30% water`, good: true });
      }
    }
    if (big && other.root >= 45 && me.root >= 30) {
      out.deepShare = Math.min(0.5, out.deepShare + 0.25);
      out.notes.push({ text: `${other.name} roots share the DEEP clay: -25%`, good: false });
    }
  }
  return out;
}
