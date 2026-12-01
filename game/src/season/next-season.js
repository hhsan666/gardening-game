// Turning the page to the next season: a fresh tally, the new season's weather, and the garden as
// it stands (crops keep growing across seasons; out-of-season ones simply slow down).
import { rollSeasonWeather } from '../weather/forecast.js';
import { newSeasonStats } from '../garden/garden-state.js';

export function beginNextSeason(state) {
  state.yearLog.push({ year: state.year, season: state.season, kg: Object.values(state.stats.harvested).reduce((a, b) => a + b, 0) });
  state.season += 1;
  if (state.season > 3) { state.season = 0; state.year += 1; }
  state.day = 1;
  state.minutes = 0;
  state.weatherDays = rollSeasonWeather(state.seed, state.year, state.season);
  state.stats = newSeasonStats();
}
