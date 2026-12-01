// The title: Underloam's hillside at golden hour, a row of crops at every stage with their roots
// showing in the cross-section, and the rule of the garden in one line.
import { newGame } from '../garden/garden-state.js';
import { newPlant } from '../crops/plant-state.js';
import { drawSky } from '../render/sky.js';
import { drawHills, drawRainButt, drawStall } from '../render/landscape.js';
import { drawSoilSection } from '../render/soil-section.js';
import { drawWorms } from '../render/critters.js';
import { drawPlotPlant } from '../render/plants/draw-plant.js';
import { text, panel, SANS, SERIF } from '../render/text.js';
import { PAL } from '../render/palette.js';

const SHOWCASE = [['radish', 1], ['carrot', 0.6], ['lettuce', 0.9], ['marigold', 1], ['tomato', 1], ['basil', 0.5], ['beans', 0.85], ['beetroot', 1], ['sunflower', 0.9], ['pumpkin', 1], ['loamberry', 1], ['leek', 0.7]];

export function createTitleScreen(app) {
  const demo = newGame(app.seed);
  demo.plots.forEach((p, i) => {
    const [id, g] = SHOWCASE[i];
    p.plant = newPlant(id, 0);
    p.plant.growth = g;
    p.soil.water = p.soil.water.map((w, k) => w * (k === 0 ? 1.2 : 1));
  });
  return {
    enter() {},
    update(dt, input) {
      if (input.hit('Enter', ' ') || input.mouse.clicked) app.newGarden();
      if (input.hit('b')) app.goAlmanac();
    },
    draw(ctx, t) {
      drawSky(ctx, { season: 1, minutes: 760, weatherId: 'sun' }, t);
      drawHills(ctx, 1, 0, t);
      drawRainButt(ctx, demo.butt, 0);
      drawStall(ctx, 0);
      drawSoilSection(ctx, demo.plots, { t });
      drawWorms(ctx, demo.plots, t);
      demo.plots.forEach((p) => drawPlotPlant(ctx, p, t));
      panel(ctx, 262, 60, 500, 150, { fill: 'rgba(251,246,234,0.94)' });
      text(ctx, 'UNDERLOAM', 512, 120, { size: 58, weight: 'bold', align: 'center', font: SERIF, color: PAL.terracotta });
      text(ctx, 'a garden that grows below as well as above', 512, 146, { size: 15, align: 'center', font: SERIF, color: PAL.inkSoft });
      text(ctx, 'Water sinks one layer a night. Roots drink only where they reach.', 512, 172, { size: 13, weight: 'bold', align: 'center', font: SANS, color: '#2f5a6e' });
      text(ctx, 'Enter / click: begin a new garden    ·    B: the Almanac', 512, 198, { size: 12, align: 'center', font: SANS, color: PAL.ink });
      text(ctx, `Plot 7, Underloam Allotments · seed ${app.seed}`, 512, 630, { size: 11, align: 'center', font: SANS, color: '#fbf6ea' });
    },
  };
}
