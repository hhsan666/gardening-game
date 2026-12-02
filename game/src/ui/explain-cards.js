// Three cards at the bottom right that explain, with numbers, what is happening on the plot in
// focus: how its root-zone water turns into growth, what tonight will do to its water, and what its
// neighbours are doing to it. Cause on the left, effect on the right.
import { cropById } from '../data/crops-catalog.js';
import { LAYERS, moistureOf } from '../soil/soil-layers.js';
import { growthBreakdown } from '../crops/growth-per-day.js';
import { reachedLayerNames } from '../roots/root-depth.js';
import { moistureWord } from '../crops/water-response.js';
import { neighbourPlots } from '../neighbours/adjacency.js';
import { companionEffects } from '../neighbours/companion-effects.js';
import { shadeAndCompetition } from '../neighbours/shade-and-competition.js';
import { beeSource } from '../neighbours/pollinators.js';
import { weatherOn } from '../weather/forecast.js';
import { evaporationToday } from '../soil/evaporation.js';
import { text, panel, wrap, SANS, SERIF } from '../render/text.js';
import { PAL } from '../render/palette.js';
import { BOTTOM_Y } from './bottom-bar.js';

const CARD_W = 166;

function card(ctx, i, title, big, small, tone) {
  const x = 512 + i * (CARD_W + 6);
  const y = BOTTOM_Y + 5;
  panel(ctx, x, y, CARD_W, 82, { fill: PAL.paper, r: 6, shadow: false });
  ctx.fillStyle = tone;
  ctx.fillRect(x, y, 4, 82);
  text(ctx, title, x + 11, y + 15, { size: 9.5, weight: 'bold', color: PAL.inkSoft, font: SANS, maxWidth: CARD_W - 18 });
  text(ctx, big, x + 11, y + 38, { size: 17, weight: 'bold', color: PAL.ink, font: SERIF, maxWidth: CARD_W - 18 });
  const lines = wrap(ctx, small, CARD_W - 20, 10.5).slice(0, 3);
  if (wrap(ctx, small, CARD_W - 20, 10.5).length > 3) lines[2] = `${lines[2].replace(/[ ,.;:]*$/, '')}…`;
  lines.forEach((l, k) => text(ctx, l, x + 11, y + 53 + k * 12, { size: 10.5, color: PAL.inkSoft, font: SANS }));
}

/** "TOPSOIL", "TOPSOIL + SUBSOIL" or "all three layers": the layers a root of this depth reaches. */
function reachedShort(depthCm) {
  const names = reachedLayerNames(depthCm);
  return names.split(' + ').length === 3 ? 'all three layers' : names;
}

export function drawExplainCards(ctx, state, focus) {
  const plot = state.plots[focus] ?? state.plots[0];
  const today = weatherOn(state, state.day - 1);
  const tomorrow = weatherOn(state, state.day);
  const ns = neighbourPlots(state.plots, plot.index);
  if (plot.plant && !plot.plant.dead) {
    const comp = companionEffects(plot, ns);
    const shade = shadeAndCompetition(plot, ns, state.season);
    const g = growthBreakdown(plot, { season: state.season, weather: today, neighbourGrowth: comp.growth * shade.growth });
    const crop = cropById(plot.plant.id);
    const pct = Math.round(g.zone * 100);
    const perDay = Math.round(g.rate * 100);
    card(ctx, 0, `ROOTS → GROWTH · ${crop.name.toUpperCase()}`, `${pct}% → +${perDay}%/day`,
      `Roots ${g.depth} cm drink ${reachedShort(g.depth)}: ${moistureWord(crop, g.zone)} (wants ${Math.round(crop.wet[0] * 100)}–${Math.round(crop.wet[1] * 100)}%)`, g.factors.water >= 1 ? PAL.good : PAL.bad);
    const bees = beeSource(state.plots, plot.index);
    const note = [...(g.rotationNote ? [g.rotationNote] : []), ...comp.notes, ...(bees ? [{ text: `Bees from the ${bees.toLowerCase()}: +1 fruit a picking`, good: true }] : []), ...shade.notes][0];
    card(ctx, 2, 'NEIGHBOURS & SOIL MEMORY', note ? note.text.split(':')[1]?.trim() ?? note.text : 'no effect',
      note ? note.text.split(':')[0] : 'Sow marigolds or peas beside it: aphids -50%, +nitrogen', note ? (note.good ? PAL.good : PAL.bad) : PAL.inkSoft);
  } else {
    card(ctx, 0, `PLOT ${plot.index + 1} · EMPTY`, `${Math.round(moistureOf(plot.soil, 0) * 100)}% / ${Math.round(moistureOf(plot.soil, 1) * 100)}% / ${Math.round(moistureOf(plot.soil, 2) * 100)}%`,
      `Top / sub / deep water. Fertility ${Math.round(plot.soil.fert)}. Sow with a packet selected.`, PAL.inkSoft);
    card(ctx, 2, 'NEIGHBOURS & SOIL MEMORY', 'plan the row', 'Legumes feed the plots beside them; tall crops shade them.', PAL.inkSoft);
  }
  const top = moistureOf(plot.soil, 0);
  const spare = Math.max(0, plot.soil.water[0] - LAYERS[0].cap * LAYERS[0].keep);
  const sinks = (spare * 0.55).toFixed(1);
  card(ctx, 1, 'TONIGHT THE WATER SINKS', `${sinks} mm ↓ subsoil`,
    `Topsoil ${Math.round(top * 100)}% now; sun takes ${evaporationToday(today, state.season, { mulch: plot.soil.mulch > 0 }).toFixed(1)} mm today. Tomorrow: ${tomorrow.name}${tomorrow.rain ? ` +${tomorrow.rain} mm` : ''}.`, PAL.waterDeep);
}
