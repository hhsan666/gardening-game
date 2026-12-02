// When will each crop be ready? From every living plant's growth and tonight's rate, the day of the
// season it should ripen, so the calendar can show crops paying off on different days.
import { cropById } from '../data/crops-catalog.js';
import { DAYS_PER_SEASON } from '../data/seasons.js';
import { growthBreakdown } from '../crops/growth-per-day.js';
import { weatherOn } from '../weather/forecast.js';
import { neighbourPlots } from '../neighbours/adjacency.js';
import { companionEffects } from '../neighbours/companion-effects.js';
import { shadeAndCompetition } from '../neighbours/shade-and-competition.js';

/** [{plot, cropId, nights, day}]: nights until it ripens, and the season day (Infinity past the season's end). */
export function ripeningForecast(state) {
  const today = weatherOn(state, state.day - 1);
  const out = [];
  state.plots.forEach((plot, i) => {
    const plant = plot.plant;
    if (!plant || plant.dead || plant.growth >= 1) return;
    const ns = neighbourPlots(state.plots, i);
    const g = growthBreakdown(plot, { season: state.season, weather: today, neighbourGrowth: companionEffects(plot, ns).growth * shadeAndCompetition(plot, ns, state.season).growth });
    const nights = g.rate > 0 ? Math.ceil((1 - plant.growth) / g.rate) : Infinity;
    const day = state.day + nights;
    out.push({ plot: i, cropId: plant.id, nights, day: day <= DAYS_PER_SEASON ? day : Infinity, color: cropById(plant.id).colors[0] });
  });
  return out;
}
