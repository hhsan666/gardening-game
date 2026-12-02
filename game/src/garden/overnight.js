// The night, in order: the day's sun dries the topsoil; every crop drinks from the layers its roots
// reach and grows by what it got; water sinks one layer; soil, worms and pests take their turn;
// then the calendar turns, the next day's frost or rain arrives, and orders are settled.
// Everything worth telling is collected into the morning report, with its numbers.
import { sinkWaterOvernight } from '../soil/water-sinks-overnight.js';
import { drinkFromReachedLayers } from '../roots/roots-drink-where-they-reach.js';
import { evaporateTopsoil } from '../soil/evaporation.js';
import { rainOnSoil, rainIntoButt } from '../soil/rain-and-runoff.js';
import { feedOvernight } from '../soil/fertility.js';
import { wormsOvernight } from '../soil/worms.js';
import { moistureOf } from '../soil/soil-layers.js';
import { growthBreakdown } from '../crops/growth-per-day.js';
import { stageIndex, STAGE_LABELS } from '../crops/stages.js';
import { stressOvernight, ripenessOvernight } from '../crops/health-and-stress.js';
import { neighbourPlots } from '../neighbours/adjacency.js';
import { companionEffects } from '../neighbours/companion-effects.js';
import { shadeAndCompetition } from '../neighbours/shade-and-competition.js';
import { rollAphids } from '../pests/aphids.js';
import { rollSlugs } from '../pests/slugs.js';
import { rollGrubs, grubsChewOvernight } from '../pests/grubs.js';
import { rollBirds } from '../pests/birds.js';
import { frostOvernight } from '../weather/frost.js';
import { weatherOn } from '../weather/forecast.js';
import { easeGlutOvernight } from '../market/prices.js';
import { settleOrders } from '../market/orders.js';
import { absoluteDay } from '../calendar/calendar.js';
import { cropById } from '../data/crops-catalog.js';
import { WEATHER } from '../data/weather-table.js';
import { makeRng, hashSeed } from '../core/rng.js';

/** Run one night. Mutates state; returns the report the night screen shows. */
export function runNight(state) {
  const rng = makeRng(hashSeed('night', state.seed, absoluteDay(state)));
  const today = weatherOn(state, state.day - 1);
  const tomorrow = weatherOn(state, state.day);
  const report = { day: state.day, season: state.season, today: today.id, tomorrow: tomorrow.id, lines: [], plots: [], sunk: 0, grew: 0 };
  const before = state.plots.map((p) => p.soil.water.slice());

  // 1. The day's sun on the topsoil, softened by mulch and by a tall neighbour's shade.
  const effects = state.plots.map((p, i) => {
    const ns = neighbourPlots(state.plots, i);
    return { comp: companionEffects(p, ns), shade: shadeAndCompetition(p, ns, state.season) };
  });
  let evaporated = 0;
  state.plots.forEach((p, i) => { evaporated += evaporateTopsoil(p.soil, today, { shade: effects[i].shade.evap, season: state.season }); });

  // 2. Crops drink from where their roots reach, and grow.
  state.plots.forEach((plot, i) => {
    const plant = plot.plant;
    if (!plant || plant.dead) return;
    const crop = cropById(plant.id);
    const neighbourGrowth = effects[i].comp.growth * effects[i].shade.growth;
    const g = growthBreakdown(plot, { season: state.season, weather: today, neighbourGrowth });
    const size = [0.25, 0.45, 0.75, 1, 1][stageIndex(plant.growth)];
    const drink = drinkFromReachedLayers(plot.soil, g.depth, crop.thirst * size, { deepShare: effects[i].shade.deepShare });
    const supplyF = 0.5 + 0.5 * drink.share;
    const stageBefore = stageIndex(plant.growth);
    plant.growth = Math.min(1, plant.growth + g.rate * supplyF);
    plant.lastRate = g.rate * supplyF;
    plant.lastZone = g.zone;
    plant.history.push(Math.round(plant.growth * 100));
    report.grew += g.rate * supplyF;
    const dryBefore = plant.dryNights;
    const losses = stressOvernight(plot, crop, g.zone, drink.share, absoluteDay(state));
    if (!plant.dead && plant.dryNights === 1 && dryBefore === 0) {
      (state.stats.troubles ??= []).push({ crop: crop.id, cause: 'wilt', zone: Math.round(g.zone * 100), depth: g.depth, day: state.day, top: Math.round(moistureOf(plot.soil, 0) * 100) });
      report.lines.push({ good: false, text: `${crop.name} on plot ${i + 1} wilted: roots at ${g.depth} cm found ${Math.round(g.zone * 100)}%` });
    }
    for (const l of losses) {
      l.depth = g.depth;
      state.stats.losses.push({ crop: crop.id, cause: l.cause, zone: Math.round(g.zone * 100), depth: g.depth, day: state.day, top: Math.round(moistureOf(plot.soil, 0) * 100) });
      report.lines.push({ good: false, text: `${crop.name} on plot ${i + 1} died: ${l.cause === 'drought' ? `roots at ${g.depth} cm found ${Math.round(g.zone * 100)}% moisture` : 'roots drowned'}` });
    }
    const stageNow = stageIndex(plant.growth);
    if (stageNow > stageBefore && !plant.dead) report.plots.push({ i, text: `${crop.name}: ${STAGE_LABELS[stageNow]}` });
    if (ripenessOvernight(plant) && plant.readyDays === 3) report.lines.push({ good: false, text: `${crop.name} on plot ${i + 1} is going over — pick it!` });
  });

  // 3. Water sinks one layer through every plot.
  state.plots.forEach((p) => { const s = sinkWaterOvernight(p.soil); report.sunk += s.topToSub + s.subToDeep; });

  // 4. Soil life, feeding and pests.
  state.plots.forEach((plot, i) => {
    const crop = plot.plant && !plot.plant.dead ? cropById(plot.plant.id) : null;
    feedOvernight(plot.soil, crop, effects[i].comp.legumes);
    wormsOvernight(plot.soil, rng, tomorrow.frost);
    if (plot.soil.mulch > 0) plot.soil.mulch -= 1;
    const pestNews = [
      rollAphids(plot, rng, { season: state.season, weather: today, companion: effects[i].comp, guard: state.upgrades.aphidGuard ? 0.5 : 1 }),
      rollSlugs(plot, rng, { season: state.season, guard: state.upgrades.slugGuard ? 0.3 : 1 }),
      rollGrubs(plot, rng, { season: state.season }),
      rollBirds(plot, rng, { guarded: state.upgrades.birdGuard }),
    ].filter(Boolean);
    grubsChewOvernight(plot);
    for (const n of pestNews) {
      state.stats.events.push({ day: state.day, kind: n.pest });
      if (n.pest !== 'birds' && plot.plant) (state.stats.troubles ??= []).push({ crop: plot.plant.id, cause: n.pest, day: state.day, top: n.top });
      const where = `plot ${i + 1}`;
      if (n.pest === 'slugs') report.lines.push({ good: false, text: `Slugs on the ${n.crop} (${where}): topsoil ${n.top}% wet` });
      if (n.pest === 'aphids') report.lines.push({ good: false, text: `Aphids on the ${n.crop} (${where})` });
      if (n.pest === 'grubs') report.lines.push({ good: false, text: `A chafer grub in the subsoil under ${where}` });
      if (n.pest === 'birds') {
        state.stats.losses.push({ crop: plot.plant.id, cause: 'birds', day: state.day });
        report.lines.push({ good: false, text: `Pigeons took the seed on ${where}` });
      }
    }
  });
  easeGlutOvernight(state);

  // 5. Frost on the way into tomorrow; fleeces come off after the night.
  for (const f of frostOvernight(state.plots, tomorrow, rng)) {
    state.stats.losses.push({ crop: state.plots[f.plot].plant.id, cause: 'frost', day: state.day });
    report.lines.push({ good: false, text: `Frost killed the ${f.crop} on plot ${f.plot + 1}` });
  }
  if (tomorrow.frost && state.day < 12) state.stats.events.push({ day: state.day + 1, kind: 'frost' }); // next season's frost is next season's
  state.plots.forEach((p) => { p.soil.fleece = false; });

  // 6. Orders settle against the basket.
  report.lines.push(...settleOrders(state));

  // 7. The water picture for the report: what sank where.
  report.water = state.plots.map((p, i) => ({ before: before[i], after: p.soil.water.slice() }));
  report.evaporated = evaporated;
  state.stats.kgByDay.push(state.stats.kgToday ?? 0);
  state.stats.kgToday = 0;
  return report;
}

/** Morning: the calendar has turned; tomorrow's rain falls and the butt fills. */
export function startMorning(state) {
  const w = weatherOn(state, state.day - 1);
  state.minutes = 0;
  if (w.rain > 0) {
    for (const p of state.plots) rainOnSoil(p.soil, w.rain);
    state.butt.water = Math.min(state.butt.capacity, state.butt.water + rainIntoButt(w.rain));
    state.stats.events.push({ day: state.day, kind: w.id });
  }
  return WEATHER[w.id];
}
