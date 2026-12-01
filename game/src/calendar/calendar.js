// Dates in Underloam: year, season and day of the season (1..12).
import { SEASONS, DAYS_PER_SEASON } from '../data/seasons.js';

export function dateLabel(state) {
  return `${SEASONS[state.season].name} · Day ${state.day} of ${DAYS_PER_SEASON} · Year ${state.year}`;
}

/** A running day count from the first morning, for sowing records and graphs. */
export function absoluteDay(state) {
  return (state.year - 1) * 4 * DAYS_PER_SEASON + state.season * DAYS_PER_SEASON + state.day;
}

export function isLastDayOfSeason(state) {
  return state.day >= DAYS_PER_SEASON;
}
