// The season in numbers: what was picked (by crop, in units and kilos), what it earned, the orders
// filled, the day-by-day harvest with the weather events marked, the losses and their fixes, and
// a star rating against a target that grows each season.
import { CROPS } from '../data/crops-catalog.js';
import { ORDERS } from '../data/orders-catalog.js';
import { adviceFromLosses } from './failure-advice.js';
import { ordersFilledThisSeason } from '../market/orders.js';
import { seasonMedals, previousSeasonKg } from './medals.js';

export function seasonSummary(state) {
  const s = state.stats;
  const perCrop = CROPS.filter((c) => s.harvested[c.id]).map((c) => ({ crop: c, units: s.harvested[c.id], kg: s.harvested[c.id] * c.kg }))
    .sort((a, b) => b.kg - a.kg);
  const kg = perCrop.reduce((a, c) => a + c.kg, 0);
  const target = [2.5, 4, 5, 3][state.season] * (1 + 0.3 * (state.year - 1));
  const stars = kg >= target * 2 ? 3 : kg >= target ? 2 : kg > 0 ? 1 : 0;
  const ordersHere = ORDERS.filter((o) => o.season === state.season);
  const filled = ordersFilledThisSeason(state);
  return {
    kg,
    target,
    stars,
    coins: s.coins,
    perCrop,
    daily: s.kgByDay.slice(),
    events: s.events.slice(),
    advice: adviceFromLosses(s.losses, s.troubles ?? []).slice(0, 3),
    orders: { filled, total: ordersHere.length },
    poured: s.waterPoured,
    medals: seasonMedals(s, kg),
    lastKg: previousSeasonKg(state),
    nextOrders: ORDERS.filter((o) => o.season === (state.season + 1) % 4),
  };
}
