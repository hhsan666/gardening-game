// Three upgrades to choose from as a season closes; the choice carries into the next season.
import { UPGRADES } from '../data/upgrades-catalog.js';
import { makeRng, hashSeed } from '../core/rng.js';
import { addTo } from '../player/inventory.js';

export function offerUpgrades(state) {
  const rng = makeRng(hashSeed('upgrades', state.seed, state.year, state.season));
  const pool = UPGRADES.filter((u) => !state.upgrades[u.apply] || ['mulch', 'compost', 'fleece', 'canCapacity', 'buttCapacity', 'worms'].includes(u.apply));
  const offer = [];
  while (offer.length < 3 && pool.length > 0) offer.push(pool.splice(Math.floor(rng.next() * pool.length), 1)[0]);
  return offer;
}

export function applyUpgrade(state, upgrade) {
  switch (upgrade.apply) {
    case 'canCapacity': state.can.capacity += upgrade.n; break;
    case 'buttCapacity': state.butt.capacity += upgrade.n; break;
    case 'mulch': case 'compost': case 'fleece': addTo(state.items, upgrade.apply, upgrade.n); break;
    case 'worms': for (const p of state.plots) p.soil.worms = Math.min(6, p.soil.worms + upgrade.n); break;
    default: state.upgrades[upgrade.apply] = upgrade.n;
  }
  state.upgrades.owned = [...(state.upgrades.owned ?? []), upgrade.id];
}
