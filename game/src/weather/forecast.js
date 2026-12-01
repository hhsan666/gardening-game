// Each season's weather is rolled once, from the garden's seed, when the season begins: the same
// seed always brings the same rain. The calendar shows today and the next three days.
import { makeRng, hashSeed } from '../core/rng.js';
import { WEATHER, WEATHER_ODDS } from '../data/weather-table.js';
import { DAYS_PER_SEASON } from '../data/seasons.js';

export function rollSeasonWeather(seed, year, season) {
  const rng = makeRng(hashSeed('weather', seed, year, season));
  const days = [];
  for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
    let kind = rng.weighted(WEATHER_ODDS[season]);
    // A dry spell never lasts more than four days, and the first day of a season is never a storm.
    const lastFour = days.slice(-4);
    if (lastFour.length === 4 && lastFour.every((k) => WEATHER[k].rain === 0) && rng.chance(0.7)) kind = 'rain';
    if (d === 0 && kind === 'storm') kind = 'cloud';
    days.push(kind);
  }
  return days;
}

/** The weather record for a day index of the season (0-based). */
export function weatherOn(state, dayIndex) {
  const id = state.weatherDays[Math.max(0, Math.min(state.weatherDays.length - 1, dayIndex))];
  return WEATHER[id];
}
