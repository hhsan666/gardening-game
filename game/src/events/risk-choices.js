// Before bed, if tomorrow brings danger, Ottilie chooses how to meet it. Each option says what it
// costs and what it risks, so the choice is a real one.
import { cropById } from '../data/crops-catalog.js';
import { weatherOn } from '../weather/forecast.js';
import { takeFrom, addTo } from '../player/inventory.js';
import { harvestPlant } from '../crops/harvest.js';

const living = (p) => p.plant && !p.plant.dead;

export function choiceForTonight(state) {
  const tomorrow = weatherOn(state, state.day);
  const tender = state.plots.filter((p) => living(p) && cropById(p.plant.id).tender);
  if (tomorrow.frost && tender.length > 0) {
    const beds = new Set(tender.map((p) => p.bed)).size;
    return {
      kind: 'frost', title: `FROST TONIGHT: ${tender.length} tender crop${tender.length > 1 ? 's' : ''} in the open`,
      options: [
        { key: '1', label: `Fleece ${beds} bed${beds > 1 ? 's' : ''}`, cost: `uses ${beds} fleece (you have ${state.items.fleece ?? 0})`, risk: 'safe', ok: (state.items.fleece ?? 0) >= beds },
        { key: '2', label: 'Pick the tender crops early', cost: 'yield -30%, unripe ones are lost', risk: 'certain loss' },
        { key: '3', label: 'Leave them', cost: 'nothing', risk: `each dies unless snow cover (50%)` },
      ],
    };
  }
  if (tomorrow.id === 'storm') {
    const tall = state.plots.filter((p) => living(p) && cropById(p.plant.id).tags.includes('tall'));
    return {
      kind: 'storm', title: `STORM TOMORROW: 22 mm of rain${tall.length ? `, ${tall.length} tall crop${tall.length > 1 ? 's' : ''} exposed` : ''}`,
      options: [
        { key: '1', label: 'Stake and tie', cost: '60 min of tomorrow', risk: 'safe' },
        { key: '2', label: 'Lay straw on the beds', cost: `uses straw (you have ${state.items.mulch ?? 0})`, risk: 'topsoil runoff halved', ok: (state.items.mulch ?? 0) > 0 },
        { key: '3', label: 'Leave it', cost: 'nothing', risk: '35% each tall crop is flattened (-40% growth)' },
      ],
    };
  }
  if (tomorrow.id === 'heat') {
    return {
      kind: 'heat', title: 'HEATWAVE TOMORROW: topsoil will lose 6.5 mm',
      options: [
        { key: '1', label: 'Mulch the driest bed', cost: `uses straw (you have ${state.items.mulch ?? 0})`, risk: 'safe', ok: (state.items.mulch ?? 0) > 0 },
        { key: '2', label: 'Soak tonight with the last of the can', cost: `${state.can.water} L, sinks to the roots by dawn`, risk: 'safe if the can is full' },
        { key: '3', label: 'Leave it', cost: 'nothing', risk: 'shallow crops may wilt' },
      ],
    };
  }
  return null;
}

/** Apply option k of a choice. Returns a line for the morning report. */
export function resolveChoice(state, choice, k, rng) {
  if (choice.kind === 'frost') {
    const tenderPlots = state.plots.filter((p) => living(p) && cropById(p.plant.id).tender);
    if (k === 1) {
      const beds = [...new Set(tenderPlots.map((p) => p.bed))];
      for (const b of beds) if (takeFrom(state.items, 'fleece')) state.plots.forEach((p) => { if (p.bed === b) p.soil.fleece = true; });
      return 'Fleece laid over the tender beds';
    }
    if (k === 2) {
      let units = 0;
      for (const p of tenderPlots) {
        if (p.plant.growth >= 0.7) { p.plant.growth = 1; const got = harvestPlant(p); const u = Math.max(1, Math.round(got.units * 0.7)); addTo(state.basket, got.cropId, u); units += u; }
        if (p.plant) p.plant = null;
      }
      return `Picked early: ${units} units saved`;
    }
    return 'Left to the frost';
  }
  if (choice.kind === 'storm') {
    if (k === 1) { state.stormGuard = 'staked'; state.minutesDebt = 60; return 'Tall crops staked and tied'; }
    if (k === 2 && takeFrom(state.items, 'mulch')) { state.plots.forEach((p) => { p.soil.mulch = Math.max(p.soil.mulch, 2); }); return 'Straw laid against the storm'; }
    for (const p of state.plots) if (living(p) && cropById(p.plant.id).tags.includes('tall') && rng.chance(0.35)) { p.plant.lodged = true; p.plant.growth *= 0.6; }
    return 'Left to the storm';
  }
  if (choice.kind === 'heat') {
    if (k === 1 && takeFrom(state.items, 'mulch')) {
      const driest = state.plots.reduce((a, p) => (p.soil.water[0] < a.soil.water[0] ? p : a));
      state.plots.forEach((p) => { if (p.bed === driest.bed) p.soil.mulch = Math.max(p.soil.mulch, 3); });
      return `Straw mulch on bed ${driest.bed + 1}`;
    }
    if (k === 2) return 'Evening soak: it will sink to the roots by dawn';
    return 'Left to the heat';
  }
  return '';
}
