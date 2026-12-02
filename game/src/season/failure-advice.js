// Turning the season's losses into "what happened, and what to do next time", with the numbers.
import { cropById } from '../data/crops-catalog.js';
import { HESPER_SAYS } from '../data/characters.js';

const FIX = {
  wilt: (l, crop) => crop.root <= 20
    ? `Shallow roots (${crop.root} cm) live in the topsoil: water them every morning, or mulch (-60% drying)`
    : `Soak the bed the evening before a hot day: it reaches ${crop.name}'s roots (${l.depth ?? crop.root} cm) by dawn`,
  drought: (l, crop) => crop.root <= 20
    ? `Shallow roots (${crop.root} cm) live in the topsoil: water them every morning, or mulch (-60% drying)`
    : `Soak the bed the evening before a hot day: it reaches ${crop.name}'s roots (${l.depth ?? crop.root} cm) by dawn`,
  waterlogged: () => 'Let the topsoil dry between waterings; it drains one layer a night',
  frost: () => 'Fleece the bed when the calendar shows a frost night, or sow hardy crops',
  slugs: (l) => `Topsoil was ${l.top ?? 80}% wet at night: water deep, not often, or fit copper tape`,
  aphids: () => 'Sow marigolds beside soft crops: aphids -50%',
  grubs: () => 'Click a grub in the cross-section to dig it out before it chews the roots',
  birds: () => 'New seed needs a scarecrow (season upgrade)',
};

/** Group losses (deaths) and troubles (wilting, pests), deaths first: [{crop, cause, n, why, fix, says}]. */
export function adviceFromLosses(losses, troubles = []) {
  const groups = new Map();
  for (const l of [...losses.map((x) => ({ ...x, fatal: true })), ...troubles]) {
    const k = `${l.crop}:${l.cause}`;
    if (!groups.has(k)) groups.set(k, { ...l, n: 0 });
    groups.get(k).n += 1;
  }
  return [...groups.values()].sort((a, b) => (b.fatal ? 1 : 0) - (a.fatal ? 1 : 0) || b.n - a.n).map((g) => {
    const crop = cropById(g.crop);
    return {
      crop: crop.name,
      cause: g.cause,
      n: g.n,
      why: whyText(g, crop),
      fix: (FIX[g.cause] ?? (() => 'Keep an eye on the cross-section'))(g, crop),
      says: HESPER_SAYS[g.cause] ?? '',
    };
  });
}

function whyText(g, crop) {
  switch (g.cause) {
    case 'wilt': return `${crop.name} wilted ×${g.n}: roots at ${g.depth ?? '?'} cm found ${g.zone ?? '?'}% moisture`;
    case 'aphids': return `Aphids on the ${crop.name} ×${g.n}: growth -30% until brushed off`;
    case 'drought': return `${crop.name} ×${g.n} dried out: roots at ${g.depth ?? '?'} cm found ${g.zone ?? '?'}% moisture`;
    case 'waterlogged': return `${crop.name} ×${g.n} rotted: root zone ${g.zone ?? "?"}% wet for 3 nights`;
    case 'frost': return `${crop.name} ×${g.n} froze: tender, no fleece`;
    case 'slugs': return g.fatal ? `${crop.name} ×${g.n} eaten by slugs` : `Slugs on the ${crop.name} ×${g.n}: topsoil ${g.top ?? '75+'}% wet at night`;
    case 'grubs': return g.fatal ? `${crop.name} ×${g.n} roots chewed by chafer grubs` : `Chafer grubs under the ${crop.name} ×${g.n}: roots chewed`;
    case 'birds': return `${crop.name} ×${g.n} seed taken by pigeons`;
    default: return `${crop.name} ×${g.n} lost to ${g.cause}`;
  }
}
