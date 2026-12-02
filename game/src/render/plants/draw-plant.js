// Draw one plot's plant at any stage: a seed in the soil, a two-leaf sprout, then the crop's own
// form (leafy, root, bulb, climber, fruiting, sprawler, tall, herb or flower), with its roots in the
// cross-section, droop when thirsty, a collapse when dead, and its pests on show.
import { cropById } from '../../data/crops-catalog.js';
import { GROUND_Y } from '../../garden/beds-layout.js';
import { rootDepthCm } from '../../roots/root-depth.js';
import { stageIndex } from '../../crops/stages.js';
import { drawRoots } from '../roots.js';
import { leaf, stem, stressed, sway } from './plant-parts.js';
import { drawLettuce, drawSpinach, drawKale, drawCabbage } from './leafy.js';
import { drawRadish, drawCarrot, drawParsnip, drawBeetroot, drawTurnip, drawPotato, drawLoamberry } from './root-crops.js';
import { drawOnion, drawGarlic, drawLeek } from './bulbs.js';
import { drawPeas, drawBeans, drawCucumber } from './climbers.js';
import { drawTomato, drawPepper, drawAubergine, drawCourgette } from './fruiting.js';
import { drawPumpkin, drawStrawberry, drawCorn, drawSunflower } from './sprawlers-and-tall.js';
import { drawBasil, drawMarigold } from './herbs-flowers.js';

/** Plants in the beds are drawn a third larger than the almanac's, so the beds read as lush. */
export const PLANT_SCALE = 1.32;

const DRAW_BY_CROP = {
  lettuce: drawLettuce, spinach: drawSpinach, kale: drawKale, cabbage: drawCabbage,
  radish: drawRadish, carrot: drawCarrot, parsnip: drawParsnip, beetroot: drawBeetroot, turnip: drawTurnip, potato: drawPotato, loamberry: drawLoamberry,
  onion: drawOnion, garlic: drawGarlic, leek: drawLeek,
  peas: drawPeas, beans: drawBeans, cucumber: drawCucumber,
  tomato: drawTomato, pepper: drawPepper, aubergine: drawAubergine, courgette: drawCourgette,
  pumpkin: drawPumpkin, strawberry: drawStrawberry, corn: drawCorn, sunflower: drawSunflower,
  basil: drawBasil, marigold: drawMarigold,
};

/** Draw a crop by id at growth g (0..1) standing at x, as a picture (almanac) or in a plot. */
export function drawCropAt(ctx, cropId, g, x, y, t, look = { stress: 0, droop: 0 }) {
  const crop = cropById(cropId);
  if (g < 0.12) {
    ctx.fillStyle = '#6a4a30';
    ctx.beginPath();
    ctx.ellipse(x, y - 1, 9, 3.5, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8d6a8';
    ctx.beginPath();
    ctx.ellipse(x, y + 7, 3.2, 2.2, 0.4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (g < 0.38) {
    const h = 8 + (g - 0.12) * 40;
    const green = stressed(crop.colors[1].startsWith('#') && crop.kind !== 'root' ? '#7cbf5a' : '#86c25e', look.stress);
    stem(ctx, x, y, x, y - h, 1.8, '#6a9a48');
    leaf(ctx, x, y - h, -0.35 + sway(t, x, 0.06) + look.droop, 9 + g * 10, 4.5, green, 'rgba(255,255,255,0.3)');
    leaf(ctx, x, y - h, Math.PI + 0.35 + sway(t, x, 0.06) - look.droop, 9 + g * 10, 4.5, green, 'rgba(255,255,255,0.3)');
    return;
  }
  DRAW_BY_CROP[cropId](ctx, crop, g, x, y, t, look);
}

/** Draw the plant on a plot, roots first. */
export function drawPlotPlant(ctx, plot, t, { night = 0 } = {}) {
  const plant = plot.plant;
  if (!plant) return;
  const crop = cropById(plant.id);
  const x = plot.x;
  const y = GROUND_Y;
  if (plant.dead) { drawDeadPlant(ctx, x, y, plant.dead.cause); return; }
  const depth = rootDepthCm(crop, plant.growth);
  const thirsty = plant.dryNights > 0 || plant.lastZone < crop.wet[0];
  drawRoots(ctx, x, depth, { seed: plot.index * 3 + 1, thirsty, t, night });
  const stress = Math.max(0, Math.min(0.75, (100 - plant.health) / 110 + (plant.dryNights > 0 ? 0.25 : 0)));
  const droop = thirsty ? 0.35 : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(PLANT_SCALE, PLANT_SCALE);
  // a soft shadow lifts the plant off the hills behind it
  ctx.shadowColor = 'rgba(30,40,20,0.28)';
  ctx.shadowBlur = 3;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 1.5;
  drawCropAt(ctx, plant.id, plant.growth, 0, 0, t + x * 0.01, { stress, droop });
  ctx.restore();
  if (plant.aphids) drawAphids(ctx, x, y, plant.growth);
  if (plant.slug) drawSlug(ctx, x + 8, y - 4);
  if (stageIndex(plant.growth) >= 4) drawRipeGlint(ctx, x, y - 30, t);
}

function drawDeadPlant(ctx, x, y, cause) {
  const c = cause === 'frost' ? '#8f9aa8' : '#8a7452';
  stem(ctx, x, y, x + 10, y - 10, 2, c, -6);
  leaf(ctx, x + 10, y - 10, 0.6, 12, 4, c);
  leaf(ctx, x, y - 4, Math.PI - 0.4, 10, 3.5, c);
  if (cause === 'frost') {
    ctx.fillStyle = 'rgba(235,245,255,0.8)';
    for (let i = 0; i < 6; i += 1) ctx.fillRect(x - 8 + i * 4, y - 6 - (i % 3) * 4, 2, 2);
  }
}

function drawAphids(ctx, x, y, g) {
  ctx.fillStyle = '#7fd35a';
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.arc(x - 8 + (i * 7) % 18, y - 16 - (g * 40) * ((i % 4) / 4), 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSlug(ctx, x, y) {
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.ellipse(x, y, 8, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6a4a2a';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 6, y - 2); ctx.lineTo(x + 9, y - 7); ctx.moveTo(x + 4, y - 2); ctx.lineTo(x + 6, y - 7); ctx.stroke();
}

function drawRipeGlint(ctx, x, y, t) {
  // a soft golden twinkle beside a ripe crop: four thin rays and a glow, pulsing gently
  const a = 0.45 + 0.35 * Math.sin(t * 3 + x);
  const cx = x + 20;
  const cy = y - 8;
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 9);
  glow.addColorStop(0, `rgba(255,236,150,${a})`);
  glow.addColorStop(1, 'rgba(255,236,150,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 9, cy - 9, 18, 18);
  ctx.fillStyle = `rgba(255,214,90,${0.5 + a * 0.5})`;
  ctx.beginPath();
  for (let k = 0; k < 8; k += 1) {
    const r = k % 2 ? 1.6 : 6;
    const ang = (k * Math.PI) / 4;
    ctx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
  }
  ctx.closePath();
  ctx.fill();
}
