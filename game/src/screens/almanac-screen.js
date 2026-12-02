// Old Hesper's Almanac: all 27 crops, each drawn at its five stages (seed, sprout, leaf, flower,
// ripe) with its days to ripen, root depth, seasons, water band and whether to sow it today.
import { CROPS } from '../data/crops-catalog.js';
import { SEASONS } from '../data/seasons.js';
import { sowingVerdict } from '../calendar/planting-windows.js';
import { drawCropAt } from '../render/plants/draw-plant.js';
import { text, panel, measure, SANS, SERIF } from '../render/text.js';
import { PAL } from '../render/palette.js';

const NATURAL = { tall: 190, vine: 140, fruit: 125, bulb: 80, leafy: 80, root: 60, herb: 55, flower: 55 };
const STAGE_G = [0.05, 0.25, 0.55, 0.85, 1];
const STAGE_NAMES = ['seed', 'sprout', 'leaf', 'flower', 'ripe'];

export function createAlmanacScreen(app) {
  return {
    enter() {},
    update(dt, input) {
      if (input.hit('b', 'Escape', 'Enter') || input.mouse.clicked) app.back();
    },
    draw(ctx, t) {
      const st = app.state;
      ctx.fillStyle = '#efe4c8';
      ctx.fillRect(0, 0, 1024, 640);
      text(ctx, "OLD HESPER'S ALMANAC", 22, 36, { size: 24, weight: 'bold', font: SERIF, color: PAL.terracotta });
      text(ctx, `${CROPS.length} crops × 5 stages · roots to scale`, 1012, 24, { size: 12, weight: 'bold', align: 'right', color: PAL.inkSoft, font: SANS });
      drawVerdictLegend(ctx, `Sow on ${SEASONS[st.season].name} day ${st.day}:`, 1012, 40);
      STAGE_NAMES.forEach((n, k) => {
        for (let c = 0; c < 3; c += 1) text(ctx, n, 136 + c * 336 + k * 40 + 18, 56, { size: 9, align: 'center', color: PAL.inkSoft, font: SANS });
      });
      CROPS.forEach((crop, i) => {
        const col = Math.floor(i / 9);
        const row = i % 9;
        const x = 12 + col * 336;
        const y = 60 + row * 58;
        // each row is tinted by whether it can be sown today, so the season's choices read at a glance
        const v = sowingVerdict(crop, st.season, st.day).verdict;
        panel(ctx, x, y, 328, 55, { fill: v === 'best' ? '#e8f1d9' : v === 'ok' ? '#f7ecd0' : '#f4e2da', r: 5, shadow: false, border: '#cdbb94' });
        ctx.fillStyle = v === 'best' ? PAL.good : v === 'ok' ? PAL.warn : PAL.bad;
        ctx.beginPath(); ctx.arc(x + 10, y + 14, 4, 0, Math.PI * 2); ctx.fill();
        text(ctx, crop.name, x + 18, y + 17, { size: 12.5, weight: 'bold', font: SANS, maxWidth: 104 });
        const seasons = crop.seasons.map((s) => SEASONS[s].short).join('/');
        text(ctx, `${crop.days} d${crop.regrow ? ` +${crop.regrow}` : ''} · ${seasons}`, x + 8, y + 31, { size: 9.5, color: PAL.inkSoft, font: SANS, maxWidth: 112 });
        text(ctx, `roots ${crop.root} cm · wet ${Math.round(crop.wet[0] * 100)}–${Math.round(crop.wet[1] * 100)}%`, x + 8, y + 44, { size: 9.5, color: PAL.inkSoft, font: SANS, maxWidth: 112 });
        const scale = Math.min(0.62, 40 / (NATURAL[crop.kind] ?? 80));
        STAGE_G.forEach((g, k) => {
          const cx = x + 142 + k * 40;
          const base = y + 43;
          ctx.save();
          ctx.beginPath();
          ctx.rect(cx - 19, y + 2, 38, 51);
          ctx.clip();
          ctx.fillStyle = '#8a6040';
          ctx.fillRect(cx - 19, base, 38, 11);
          ctx.translate(cx, base);
          ctx.scale(scale, scale);
          drawCropAt(ctx, crop.id, g, 0, 0, t * 0.3);
          ctx.restore();
        });
      });
      drawCompanionStrip(ctx);
      text(ctx, 'B / Esc / click: back to the garden', 1012, 636, { size: 9.5, align: 'right', color: PAL.inkSoft, font: SANS });
    },
  };
}

/** Who helps whom: the neighbour rules (neighbours/companion-effects.js, shade-and-competition.js) as a strip. */
const COMPANIONS = [
  ['Peas · Beans', 'neighbours +nitrogen, +8%', '#3f8a4a'],
  ['Marigold', 'neighbours: aphids -50%', '#3f8a4a'],
  ['Flowers → bees', 'fruit +1 within 2 plots', '#3f8a4a'],
  ['Onion · Garlic · Leek', 'peas, beans -15%', '#c2452f'],
  ['Sweetcorn · Sunflower', 'shade -12%, topsoil +30%', '#d99a2b'],
  ['Deep roots 45 cm+', 'share the clay: -25%', '#c2452f'],
];

function drawCompanionStrip(ctx) {
  const y = 588;
  ctx.fillStyle = '#e8dcbc';
  ctx.fillRect(0, y - 4, 1024, 44);
  text(ctx, 'NEIGHBOURS', 12, y + 10, { size: 10, weight: 'bold', color: PAL.terracotta, font: SANS });
  text(ctx, 'who helps whom', 12, y + 23, { size: 9, color: PAL.inkSoft, font: SANS });
  COMPANIONS.forEach(([who, what, color], k) => {
    const x = 104 + k * 152;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x + 4, y + 7, 4, 0, Math.PI * 2); ctx.fill();
    text(ctx, who, x + 12, y + 10, { size: 10, weight: 'bold', color: PAL.ink, font: SANS, maxWidth: 138 });
    text(ctx, what, x + 12, y + 24, { size: 9.5, color: PAL.inkSoft, font: SANS, maxWidth: 138 });
  });
}

/** "Sow on Winter day 1:  ● now  ● slow  ● not this season", right-aligned at (right, y). */
function drawVerdictLegend(ctx, lead, right, y) {
  const items = [['now', PAL.good], ['slow', PAL.warn], ['not this season', PAL.bad]];
  const font = { size: 10.5, weight: 'bold', color: PAL.inkSoft, font: SANS };
  const widths = items.map(([w]) => measure(ctx, w, 10.5, 'bold', SANS) + 22);
  let x = right - widths.reduce((a, b) => a + b, 0);
  text(ctx, lead, x - 6, y, { ...font, align: 'right' });
  items.forEach(([word, colour], k) => {
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.arc(x + 8, y - 4, 4, 0, Math.PI * 2); ctx.fill();
    text(ctx, word, x + 15, y, font);
    x += widths[k];
  });
}
