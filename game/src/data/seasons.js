// The four seasons of the Underloam allotments. Each lasts DAYS_PER_SEASON days; a crop grows at full
// speed in its own seasons, slower in the season next to them and barely at all in the rest.
export const DAYS_PER_SEASON = 12;

export const SEASONS = [
  { id: 'spring', name: 'Spring', short: 'SPR', sky: ['#9cc8dc', '#f4e6c8'], hills: ['#a7bfa6', '#89a58a'], warmth: 12, start: [0.55, 0.62, 0.72] },
  { id: 'summer', name: 'Summer', short: 'SUM', sky: ['#7fb8dd', '#f6e2b0'], hills: ['#aebd9a', '#8fa184'], warmth: 24, start: [0.4, 0.55, 0.66] },
  { id: 'autumn', name: 'Autumn', short: 'AUT', sky: ['#a7b9cf', '#f2d3a6'], hills: ['#b59a5a', '#8d7848'], warmth: 13, start: [0.6, 0.64, 0.7] },
  { id: 'winter', name: 'Winter', short: 'WIN', sky: ['#b7c4d4', '#e9e3dc'], hills: ['#a6aeb0', '#868f93'], warmth: 3, start: [0.7, 0.7, 0.74] },
];

/** How fast a crop grows in season `s`: 1 in its own seasons, 0.55 next to one, 0.25 otherwise. */
export function seasonGrowthFactor(crop, s) {
  if (crop.seasons.includes(s)) return 1;
  const next = (s + 1) % 4;
  const prev = (s + 3) % 4;
  if (crop.seasons.includes(next) || crop.seasons.includes(prev)) return 0.55;
  return 0.25;
}
