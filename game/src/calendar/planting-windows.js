// "What should I sow now?" Every crop gets a verdict for today: best (its season, and it ripens
// before the season ends), ok (it will ripen, slowly or into the next season) or poor (wrong season,
// or a tender crop that would meet the winter frosts).
import { CROPS } from '../data/crops-catalog.js';
import { DAYS_PER_SEASON, seasonGrowthFactor } from '../data/seasons.js';

export function sowingVerdict(crop, season, day) {
  const f = seasonGrowthFactor(crop, season);
  const daysLeft = DAYS_PER_SEASON - day + 1;
  const daysNeeded = Math.ceil(crop.days / f);
  if (f >= 1 && daysNeeded <= daysLeft) return { verdict: 'best', daysNeeded };
  if (crop.tender && (season === 3 || (season === 2 && daysNeeded > daysLeft))) return { verdict: 'poor', daysNeeded };
  if (f >= 0.55) return { verdict: 'ok', daysNeeded };
  return { verdict: 'poor', daysNeeded };
}

/** All crops sorted best-first for today, for the almanac and the seed rack. */
export function sowingAdvice(season, day) {
  const rank = { best: 0, ok: 1, poor: 2 };
  return CROPS.map((c) => ({ crop: c, ...sowingVerdict(c, season, day) })).sort((a, b) => rank[a.verdict] - rank[b.verdict] || a.daysNeeded - b.daysNeeded);
}
