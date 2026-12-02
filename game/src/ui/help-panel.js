// How to play, in one card.
import { text, panel, SANS, SERIF } from '../render/text.js';
import { PAL } from '../render/palette.js';

const LINES = [
  ['Click a plot', 'sow the selected seed · water · pick when ripe · clear · brush off pests'],
  ['A / D or ← →', 'walk along the beds (walking spends minutes of the day)'],
  ['Space', 'pour the can on the plot in front of Ottilie (Shift: Deep Spike)'],
  ['1–8, Tab, wheel', 'choose a seed packet'],
  ['R', 'refill the can at the rain butt (free) or the tap (1 coin / 2 L)'],
  ['C · V · F', 'compost (+20 fertility) · straw mulch · fleece the bed against frost'],
  ['Click a grub', 'dig a chafer grub out of the subsoil'],
  ['Right-click a plot', 'pull up what grows there, to sow something else'],
  ['M', "Ferris's stall: sell the basket, buy seed"],
  ['B', 'the Almanac: every crop, stage by stage'],
  ['Enter or ☾ button', 'end the day — water sinks one layer overnight'],
  ['= / -', 'fast-forward the work (x2, x4) / back to normal pace'],
];

export function drawHelpPanel(ctx) {
  panel(ctx, 172, 96, 680, 388, { fill: PAL.paper });
  text(ctx, 'HOW UNDERLOAM GROWS', 196, 132, { size: 20, weight: 'bold', font: SERIF, color: PAL.terracotta });
  text(ctx, 'Water lands on the topsoil. Each night it sinks one layer (top → sub → deep clay). A crop drinks only from the layers its roots reach —', 196, 154, { size: 11, color: PAL.inkSoft, maxWidth: 640 });
  text(ctx, 'seedlings sip the top, a tomato at 45 cm drinks the clay. Shallow crops want a little every day; deep ones want a soak the night before.', 196, 168, { size: 11, color: PAL.inkSoft, maxWidth: 640 });
  LINES.forEach(([k, v], i) => {
    text(ctx, k, 196, 196 + i * 22, { size: 12.5, weight: 'bold', font: SANS });
    text(ctx, v, 330, 196 + i * 22, { size: 12, color: PAL.ink, font: SANS });
  });
  text(ctx, 'Press H or Esc to close', 512, 476, { size: 11, align: 'center', color: PAL.inkSoft });
}
