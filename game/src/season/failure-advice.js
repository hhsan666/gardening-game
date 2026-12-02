// Turning the season's losses into "what happened, and what to do next time", with the numbers.
import { cropById } from '../data/crops-catalog.js';
import { HESPER_SAYS } from '../data/characters.js';

const FIX = {
  wilt: (l, crop) => crop.root <= 20
    ? `Shallow roots (${crop.root} cm) live in the topsoil: water them every morning, or mulch (-60% drying)`
    : `Soak the bed the evening before a hot day: by dawn it reaches roots at ${l.depth ?? crop.root} cm`,
  drought: (l, crop) => crop.root <= 20
    ? `Shallow roots (${crop.root} cm) live in the topsoil: water them every morning, or mulch (-60% drying)`
    : `Soak the bed the evening before a hot day: by dawn it reaches roots at ${l.depth ?? crop.root} cm`,
  waterlogged: () => 'Let the topsoil dry between waterings; it drains one layer a night',
  frost: () => 'Fleece the bed when the calendar shows a frost night, or sow hardy crops',
  slugs: (l) => `Topsoil was ${l.top ?? 80}% wet at night: water deep, not often, or fit copper tape`,
  aphids: () => 'Sow marigolds beside soft crops: aphids -50%',
  grubs: () => 'Click a grub in the cross-section to dig it out before it chews the roots',
  birds: () => 'New seed needs a scarecrow (season upgrade)',
};

/** Group losses (deaths) and troubles (wilting, pests), deaths first: [{crop, cause, n, why, fix, says}].
 *  Pests are grouped by pest across crops (one fix covers them all); deaths and wilting stay per crop,
 *  because their fix depends on the crop's root depth. */
export function adviceFromLosses(losses, troubles = []) {
  const groups = new Map();
  for (const l of [...losses.map((x) => ({ ...x, fatal: true })), ...troubles]) {
    const byPest = !l.fatal && PESTS.includes(l.cause);
    const k = byPest ? `pest:${l.cause}` : `${l.crop}:${l.cause}:${l.fatal ? 'dead' : 'trouble'}`;
    if (!groups.has(k)) groups.set(k, { ...l, n: 0, crops: new Map() });
    const g = groups.get(k);
    g.n += 1;
    g.crops.set(l.crop, (g.crops.get(l.crop) ?? 0) + 1);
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

const PESTS = ['aphids', 'slugs', 'grubs'];

/** "the Runner Beans ×2, Aubergine and Tomato" for a pest that visited several crops. */
function cropList(g) {
  const parts = [...g.crops.entries()].sort((a, b) => b[1] - a[1])
    .map(([id, n]) => `${cropById(id).name}${n > 1 ? ` ×${n}` : ''}`);
  if (parts.length === 1) return `the ${parts[0]}`;
  return `the ${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

function whyText(g, crop) {
  switch (g.cause) {
    case 'wilt': return `${crop.name} wilted ×${g.n}: roots at ${g.depth ?? '?'} cm found ${g.zone ?? '?'}% moisture`;
    case 'aphids': return `Aphids on ${cropList(g)}: growth -30%${g.crops.size === 1 ? ' until brushed off' : ''}`;
    case 'drought': return `${crop.name} ×${g.n} dried out: roots at ${g.depth ?? '?'} cm found ${g.zone ?? '?'}% moisture`;
    case 'waterlogged': return `${crop.name} ×${g.n} rotted: root zone ${g.zone ?? "?"}% wet for 3 nights`;
    case 'frost': return `${crop.name} ×${g.n} froze: tender, no fleece`;
    case 'slugs': return g.fatal ? `${crop.name} ×${g.n} eaten by slugs` : `Slugs on ${cropList(g)}: topsoil ${g.top ?? '75+'}% wet at night`;
    case 'grubs': return g.fatal ? `${crop.name} ×${g.n} roots chewed by chafer grubs` : `Chafer grubs under ${cropList(g)}: roots chewed`;
    case 'birds': return `${crop.name} ×${g.n} seed taken by pigeons`;
    default: return `${crop.name} ×${g.n} lost to ${g.cause}`;
  }
}
