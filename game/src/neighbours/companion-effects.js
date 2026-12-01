// What growing beside each other does. Each rule is a small, named effect with a number, so the
// explanation cards can say exactly why a plot is faster, slower or safer than it looks.
import { cropById } from '../data/crops-catalog.js';

const hasTag = (plot, tag) => plot.plant && !plot.plant.dead && cropById(plot.plant.id).tags.includes(tag);

/** Effects on `plot` from its neighbours: multipliers and the notes that explain them. */
export function companionEffects(plot, neighbours) {
  const out = { growth: 1, aphids: 1, slugs: 1, legumes: 0, notes: [] };
  if (!plot.plant || plot.plant.dead) return out;
  const me = cropById(plot.plant.id);
  for (const n of neighbours) {
    if (!n.plant || n.plant.dead) continue;
    const other = cropById(n.plant.id);
    if (other.tags.includes('legume')) {
      out.legumes += 1;
      out.growth *= 1.08;
      out.notes.push({ text: `${other.name} beside: +nitrogen, growth +8%`, good: true });
    }
    if (other.tags.includes('deterrent')) {
      out.aphids *= 0.5;
      out.notes.push({ text: `${other.name} beside: aphids -50%`, good: true });
    }
    if (other.tags.includes('aromatic') && me.tags.includes('nightshade')) {
      out.growth *= 1.08;
      out.aphids *= 0.7;
      out.notes.push({ text: `${other.name} beside: +8% growth, aphids -30%`, good: true });
    }
    if (other.tags.includes('allium') && me.tags.includes('legume')) {
      out.growth *= 0.85;
      out.notes.push({ text: `${other.name} beside: stunts ${me.name} -15%`, good: false });
    }
    if (other.tags.includes('allium') && me.id === 'carrot') {
      out.growth *= 1.06;
      out.notes.push({ text: `${other.name} beside: masks carrot scent +6%`, good: true });
    }
    for (const fam of ['brassica', 'nightshade', 'cucurbit']) {
      if (me.tags.includes(fam) && other.tags.includes(fam)) {
        out.aphids *= 1.25;
        out.notes.push({ text: `Two ${fam}s side by side: pests +25%`, good: false });
      }
    }
  }
  return out;
}

export { hasTag };
