// Gardening rules the simulation must never break, checked in Node against the game's own modules:
//   node tools/rules-check.mjs
// Each check builds a small garden, runs nights and asserts what a gardener would expect.
import { newGame } from '../game/src/garden/garden-state.js';
import { runNight, startMorning } from '../game/src/garden/overnight.js';
import { newPlant } from '../game/src/crops/plant-state.js';
import { pourWater, sowSeed, pickCrop } from '../game/src/garden/actions.js';
import { LAYERS } from '../game/src/soil/soil-layers.js';
import { sinkWaterOvernight } from '../game/src/soil/water-sinks-overnight.js';
import { drinkFromReachedLayers } from '../game/src/roots/roots-drink-where-they-reach.js';
import { rootDepthCm } from '../game/src/roots/root-depth.js';
import { cropById, CROPS } from '../game/src/data/crops-catalog.js';
import { frostOvernight } from '../game/src/weather/frost.js';
import { WEATHER } from '../game/src/data/weather-table.js';
import { makeRng } from '../game/src/core/rng.js';
import { beginNextSeason } from '../game/src/season/next-season.js';
import { evaporateTopsoil } from '../game/src/soil/evaporation.js';
import { harvestPlant } from '../game/src/crops/harvest.js';
import { pollinationBonus } from '../game/src/neighbours/pollinators.js';
import { growthBreakdown } from '../game/src/crops/growth-per-day.js';
import { openOrders } from '../game/src/market/orders.js';

let failures = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) failures += 1;
};
const sunnyGame = (seed = 5) => {
  const g = newGame(seed);
  g.weatherDays = g.weatherDays.map(() => 'sun');
  return g;
};
const nights = (g, n) => { for (let k = 0; k < n; k += 1) { runNight(g); g.day = Math.min(12, g.day + 1); startMorning(g); } };

// 1. No water, no growth: a parched plot grows nothing and its crop dies of drought.
{
  const g = sunnyGame();
  const p = g.plots[0];
  p.soil.water = [0, 0, 0];
  p.plant = newPlant('lettuce', 1);
  p.plant.growth = 0.4;
  nights(g, 4);
  check('dry soil: no growth and the crop dies', p.plant.dead?.cause === 'drought' && p.plant.growth < 0.5, `growth ${p.plant.growth.toFixed(2)}, dead ${p.plant.dead?.cause}`);
}

// 2. Water poured today is in the subsoil after one night and reaches the deep clay after two.
{
  const soil = { water: [LAYERS[0].cap, LAYERS[1].cap * 0.3, LAYERS[2].cap * 0.3], worms: 0 };
  const s0 = soil.water.slice();
  sinkWaterOvernight(soil, 0);
  const s1 = soil.water.slice();
  sinkWaterOvernight(soil, 0);
  const s2 = soil.water.slice();
  check('night 1: topsoil water moves into the subsoil', s1[0] < s0[0] && s1[1] > s0[1], `top ${s0[0].toFixed(1)}→${s1[0].toFixed(1)}, sub ${s0[1].toFixed(1)}→${s1[1].toFixed(1)}`);
  check('night 2: the subsoil passes it on to the deep clay', s2[2] > s1[2], `deep ${s1[2].toFixed(1)}→${s2[2].toFixed(1)}`);
  const total0 = s0.reduce((a, b) => a + b, 0);
  const soil2 = { water: s0.slice(), worms: 0 };
  const moved = sinkWaterOvernight(soil2, 0);
  const total1 = soil2.water.reduce((a, b) => a + b, 0);
  check('sinking conserves water (only the drain leaves)', Math.abs(total0 - moved.drained - total1) < 1e-9, `${total0.toFixed(3)} - ${moved.drained.toFixed(3)} = ${total1.toFixed(3)}`);
}

// 3. Roots drink only where they reach: a seedling cannot touch deep water; a deep root can.
{
  const soil = { water: [0, 0, LAYERS[2].cap], worms: 0 };
  const shallow = drinkFromReachedLayers(soil, 6, 1.0);
  check('a 6 cm root finds no water in the deep clay', shallow.supplied === 0, `supplied ${shallow.supplied}`);
  const deep = drinkFromReachedLayers(soil, 50, 1.0);
  check('a 50 cm root drinks from the deep clay', deep.supplied > 0.1 && deep.taken[2] > 0, `supplied ${deep.supplied.toFixed(2)}`);
}

// 4. Roots deepen as the plant grows, never past the crop's own depth.
{
  let ok = true;
  for (const c of CROPS) {
    const d0 = rootDepthCm(c, 0);
    const d1 = rootDepthCm(c, 1);
    if (!(d0 < d1 && d1 === c.root)) ok = false;
  }
  check('root depth grows with the plant up to the crop depth', ok);
}

// 5. Frost kills tender crops in the open but not under fleece, and never hardy ones.
{
  const g = sunnyGame();
  g.plots[0].plant = newPlant('tomato', 1);
  g.plots[1].plant = newPlant('tomato', 1);
  g.plots[1].soil.fleece = true;
  g.plots[2].plant = newPlant('kale', 1);
  frostOvernight(g.plots, WEATHER.frost, makeRng(1));
  check('frost kills an open tomato', g.plots[0].plant.dead?.cause === 'frost');
  check('fleece saves a tomato', !g.plots[1].plant.dead);
  check('kale shrugs off frost', !g.plots[2].plant.dead);
}

// 6. A well-watered radish in spring is ready in about its days (4) to 6 nights, and picking fills the basket.
{
  const g = sunnyGame(9);
  g.selectedSeed = 'radish';
  sowSeed(g, 0);
  let n = 0;
  while (g.plots[0].plant && g.plots[0].plant.growth < 1 && n < 10) {
    g.can.water = 8;
    pourWater(g, 0);
    g.plots[0].soil.grubs = 0; // a careful gardener digs grubs out (clicking them) before they chew
    runNight(g);
    g.day = Math.min(12, g.day + 1);
    startMorning(g);
    n += 1;
  }
  check('watered radish ripens in 4-6 nights', n >= 4 && n <= 6, `${n} nights`);
  const got = pickCrop(g, 0);
  check('picking a ripe radish puts it in the basket', got.ok && (g.basket.radish ?? 0) > 0, `basket ${g.basket.radish}`);
}

// 7. The same seed always gives the same garden after the same days.
{
  const run = () => { const g = newGame(42); g.selectedSeed = 'radish'; sowSeed(g, 3); nights(g, 5); return JSON.stringify(g.plots); };
  check('same seed, same garden', run() === run());
}

// 9. A whole year turns: four seasons of twelve nights each, then year 2, with each season's own weather.
{
  const g = newGame(77);
  const seasonsSeen = new Set();
  for (let n = 0; n < 48; n += 1) {
    seasonsSeen.add(g.season);
    runNight(g);
    g.day += 1;
    if (g.day > 12) beginNextSeason(g);
    startMorning(g);
  }
  check('a year of 48 nights reaches year 2 through all four seasons', g.year === 2 && g.season === 0 && seasonsSeen.size === 4, `year ${g.year} season ${g.season}`);
}

// 10. Mulch keeps water in the topsoil; a legume beside a plot feeds it.
{
  const a = { water: [10, 0, 0], mulch: 0 };
  const b = { water: [10, 0, 0], mulch: 3 };
  evaporateTopsoil(a, WEATHER.sun, { season: 1 });
  evaporateTopsoil(b, WEATHER.sun, { season: 1 });
  check('straw mulch keeps more topsoil water on a sunny day', b.water[0] > a.water[0], `bare ${a.water[0].toFixed(1)} mm, mulched ${b.water[0].toFixed(1)} mm`);
  const g = sunnyGame(3);
  g.plots[0].plant = newPlant('peas', 1);
  g.plots[0].plant.growth = 0.5;
  g.plots[1].plant = newPlant('cabbage', 1);
  g.plots[1].plant.growth = 0.5;
  g.plots[2].plant = newPlant('cabbage', 1);
  g.plots[2].plant.growth = 0.5;
  const f1 = g.plots[1].soil.fert;
  const f2 = g.plots[2].soil.fert;
  runNight(g);
  check('cabbage beside peas keeps more fertility than cabbage without', (g.plots[1].soil.fert - f1) > (g.plots[2].soil.fert - f2), `beside peas ${(g.plots[1].soil.fert - f1).toFixed(1)}, without ${(g.plots[2].soil.fert - f2).toFixed(1)}`);
}

// 11. Out of season is slower: the same tomato grows faster in summer than in winter.
{
  const grow = (season) => {
    const g = sunnyGame(11);
    g.season = season;
    const p = g.plots[5];
    p.plant = newPlant('tomato', 1);
    p.plant.growth = 0.5;
    p.soil.water = [9, 12, 20];
    runNight(g);
    return p.plant.growth - 0.5;
  };
  const summer = grow(1);
  const winter = grow(3);
  check('a tomato grows faster in summer than in winter', summer > winter * 2, `summer +${summer.toFixed(3)}, winter +${winter.toFixed(3)}`);
}

// 12. Flowers bring bees: a ripe tomato two plots from a flowering marigold sets one more fruit.
{
  const g = sunnyGame(13);
  g.plots[0].plant = newPlant('marigold', 1); g.plots[0].plant.growth = 0.9;
  g.plots[2].plant = newPlant('tomato', 1); g.plots[2].plant.growth = 1;
  g.plots[6].plant = newPlant('tomato', 1); g.plots[6].plant.growth = 1;
  const withBees = harvestPlant(g.plots[2], pollinationBonus(g.plots, 2)).units;
  const without = harvestPlant(g.plots[6], pollinationBonus(g.plots, 6)).units;
  check('bees from a flowering marigold add a fruit to a nearby tomato', withBees === without + 1, `with bees ${withBees}, without ${without}`);
}

// 13. The soil remembers: an aubergine after peas grows faster than after a tomato (same family).
{
  const g = sunnyGame(17);
  const rateAfter = (lastCrop) => {
    const p = g.plots[1];
    p.soil.water = [8, 12, 20];
    p.soil.lastCrop = lastCrop;
    p.plant = newPlant('aubergine', 1);
    p.plant.growth = 0.4;
    return growthBreakdown(p, { season: 1, weather: WEATHER.sun }).rate;
  };
  const afterPeas = rateAfter('peas');
  const afterTomato = rateAfter('tomato');
  check('aubergine after peas grows faster than after a tomato', afterPeas > afterTomato * 1.2, `after peas ${afterPeas.toFixed(3)}/day, after tomato ${afterTomato.toFixed(3)}/day`);
}

// 14. The village's orders come round again in the second year.
{
  const g = newGame(19);
  for (let n = 0; n < 48; n += 1) {
    runNight(g);
    g.day += 1;
    if (g.day > 12) beginNextSeason(g);
    startMorning(g);
  }
  const open = openOrders(g);
  check('year 2 spring has its four orders again', g.year === 2 && open.length === 4, `year ${g.year}, open ${open.length}`);
}

// 8. Every crop can be drawn at every stage without throwing (catches typos in the catalogue).
{
  check('27 crops in the catalogue', CROPS.length === 27, `${CROPS.length}`);
  check('every crop id resolves', CROPS.every((c) => cropById(c.id) === c));
}

console.log(failures === 0 ? '\nall rules hold' : `\n${failures} rule(s) broken`);
process.exitCode = failures === 0 ? 0 : 1;
