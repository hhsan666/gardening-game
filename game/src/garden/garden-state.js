// A whole new game: twelve plots of soil, Ottilie at the water butt, a can, a basket and a season.
import { SEASONS } from '../data/seasons.js';
import { STARTING_SEEDS } from '../data/crops-catalog.js';
import { newSoil } from '../soil/soil-layers.js';
import { BEDS, PLOTS_PER_BED, plotCenterX } from './beds-layout.js';
import { rollSeasonWeather } from '../weather/forecast.js';
import { makeRng, hashSeed } from '../core/rng.js';

export function newGame(seed) {
  const rng = makeRng(hashSeed('soil', seed));
  const plots = [];
  for (let i = 0; i < BEDS * PLOTS_PER_BED; i += 1) {
    const start = SEASONS[0].start.map((m) => Math.min(0.95, m + rng.range(-0.08, 0.08)));
    plots.push({ index: i, bed: Math.floor(i / PLOTS_PER_BED), x: plotCenterX(i), soil: newSoil(start, Math.round(rng.range(48, 68))), plant: null });
  }
  return {
    seed,
    year: 1,
    season: 0,
    day: 1,
    minutes: 0,
    weatherDays: rollSeasonWeather(seed, 1, 0),
    plots,
    player: { x: 70, facing: 1, pose: 'idle', poseT: 0, walkT: 0 },
    can: { water: 6, capacity: 8 },
    butt: { water: 30, capacity: 60 },
    seeds: { ...STARTING_SEEDS },
    basket: {},
    items: { mulch: 2, compost: 2, fleece: 1 },
    coins: 60,
    upgrades: {},
    selectedSeed: 'radish',
    orders: { filled: [], missed: [] },
    stats: newSeasonStats(),
    yearLog: [],
    saturation: {},
    pendingChoice: null,
    report: null,
    flags: { tutorial: true },
  };
}

/** Per-season tallies for the results screen. */
export function newSeasonStats() {
  return { harvested: {}, kgByDay: [], coins: 0, losses: [], troubles: [], events: [], soldUnits: 0, waterPoured: 0 };
}
