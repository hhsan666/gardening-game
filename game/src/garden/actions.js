// Everything Ottilie can do to a plot, each with its cost in minutes of the working day. Each action
// changes the state at once (soil darkens, seed goes in, the crop lifts out) and returns a short
// result the screen turns into feedback; a refusal returns { ok: false, why }.
import { cropById } from '../data/crops-catalog.js';
import { JOB_MINUTES } from '../core/day-clock.js';
import { newPlant } from '../crops/plant-state.js';
import { harvestPlant } from '../crops/harvest.js';
import { pourOnSoil } from '../soil/watering.js';
import { addCompost } from '../soil/fertility.js';
import { addTo, takeFrom } from '../player/inventory.js';
import { neighbourPlots } from '../neighbours/adjacency.js';
import { absoluteDay } from '../calendar/calendar.js';
import { pollinationBonus } from '../neighbours/pollinators.js';
import { rememberCrop } from '../soil/crop-rotation.js';

const spend = (state, job) => {
  const speed = 1 - (state.upgrades.speed ?? 0);
  state.minutes += JOB_MINUTES[job] * speed;
};

export function sowSeed(state, i) {
  const plot = state.plots[i];
  const id = state.selectedSeed;
  if (plot.plant) return { ok: false, why: plot.plant.dead ? 'Clear the dead plant first' : 'Something is growing here' };
  if (!id || !takeFrom(state.seeds, id)) return { ok: false, why: 'No seed packet selected' };
  plot.plant = newPlant(id, absoluteDay(state));
  spend(state, 'plant');
  return { ok: true, what: 'sow', crop: cropById(id).name };
}

export function pourWater(state, i, { deep = false } = {}) {
  const plot = state.plots[i];
  if (state.can.water < 1) return { ok: false, why: 'The can is empty — refill at the rain butt' };
  state.can.water -= 1;
  const useDeep = deep && state.upgrades.deepSpike;
  const landed = pourOnSoil(plot.soil, 1, { deep: useDeep });
  if (state.upgrades.roseSpread) {
    for (const n of neighbourPlots(state.plots, i)) pourOnSoil(n.soil, state.upgrades.roseSpread);
  }
  state.stats.waterPoured += 1;
  spend(state, 'pour');
  return { ok: true, what: 'pour', landed };
}

export function pickCrop(state, i) {
  const plot = state.plots[i];
  const plant = plot.plant;
  if (!plant || plant.dead) return { ok: false, why: 'Nothing to pick' };
  if (plant.growth < 1) return { ok: false, why: `${cropById(plant.id).name} is not ripe yet` };
  const got = harvestPlant(plot, pollinationBonus(state.plots, i));
  addTo(state.basket, got.cropId, got.units);
  addTo(state.stats.harvested, got.cropId, got.units);
  state.stats.kgToday = (state.stats.kgToday ?? 0) + got.kg;
  spend(state, 'harvest');
  return { ok: true, what: 'harvest', ...got, crop: cropById(got.cropId).name };
}

export function clearPlot(state, i) {
  const plot = state.plots[i];
  if (!plot.plant) return { ok: false, why: 'Already clear' };
  rememberCrop(plot.soil, plot.plant.id);
  plot.plant = null;
  spend(state, 'dig');
  return { ok: true, what: 'clear' };
}

export function brushPests(state, i) {
  const plant = state.plots[i].plant;
  if (!plant || (!plant.aphids && !plant.slug)) return { ok: false, why: 'No pests here' };
  plant.aphids = false;
  plant.slug = false;
  spend(state, 'pest');
  return { ok: true, what: 'pests' };
}

export function digGrubs(state, i) {
  const soil = state.plots[i].soil;
  if (soil.grubs <= 0) return { ok: false, why: 'No grubs here' };
  soil.grubs = 0;
  spend(state, 'dig');
  return { ok: true, what: 'grubs' };
}

export function spreadCompost(state, i) {
  if (!takeFrom(state.items, 'compost')) return { ok: false, why: 'No compost left' };
  addCompost(state.plots[i].soil);
  spend(state, 'compost');
  return { ok: true, what: 'compost' };
}

export function laySoilMulch(state, i) {
  if (!takeFrom(state.items, 'mulch')) return { ok: false, why: 'No straw left' };
  state.plots[i].soil.mulch = 6;
  spend(state, 'mulch');
  return { ok: true, what: 'mulch' };
}

export function fleeceBed(state, bed) {
  if (!takeFrom(state.items, 'fleece')) return { ok: false, why: 'No fleece left' };
  for (const p of state.plots) if (p.bed === bed) p.soil.fleece = true;
  spend(state, 'fleece');
  return { ok: true, what: 'fleece', bed };
}

/** The one action a click means on this plot right now, in order of what the player most likely wants. */
export function smartActionFor(state, i) {
  const plot = state.plots[i];
  const plant = plot.plant;
  if (plot.soil.grubs > 0 && (!plant || plant.dead)) return 'grubs';
  if (plant && plant.dead) return 'clear';
  if (plant && (plant.aphids || plant.slug)) return 'pests';
  if (plant && plant.growth >= 1) return 'harvest';
  if (!plant && state.selectedSeed && (state.seeds[state.selectedSeed] ?? 0) > 0) return 'sow';
  return 'pour';
}
