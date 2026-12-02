// A small timelapse of the plot in focus: the same crop drawn at five moments from the day it was
// sown to today, from its own nightly growth record, so you can see it growing at a glance.
import { cropById } from '../data/crops-catalog.js';
import { STAGE_LABELS, stageIndex } from '../crops/stages.js';
import { drawCropAt } from '../render/plants/draw-plant.js';
import { text, panel, SANS } from '../render/text.js';
import { PAL } from '../render/palette.js';

const NATURAL = { tall: 190, vine: 140, fruit: 125, bulb: 80, leafy: 80, root: 60, herb: 55, flower: 55 };

export function drawGrowthTimelapse(ctx, plot, t, x = 800, y = 132) {
  const plant = plot.plant;
  if (!plant || plant.dead || plant.history.length < 2) return;
  const crop = cropById(plant.id);
  const series = [0, ...plant.history.map((v) => v / 100)];
  const picks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * (series.length - 1)));
  const w = 216;
  const h = 92;
  panel(ctx, x, y, w, h, { fill: 'rgba(251,246,234,0.9)', r: 6 });
  text(ctx, `TIMELAPSE · ${crop.name.toUpperCase()}`, x + 8, y + 13, { size: 9, weight: 'bold', color: PAL.inkSoft, font: SANS, maxWidth: 104 });
  const scale = Math.min(0.5, 44 / (NATURAL[crop.kind] ?? 80));
  picks.forEach((idx, k) => {
    const g = series[idx];
    const cx = x + 22 + k * 43;
    const base = y + 70;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - 20, y + 16, 40, 62);
    ctx.clip();
    ctx.fillStyle = '#8a6040';
    ctx.fillRect(cx - 20, base, 40, 8);
    ctx.translate(cx, base);
    ctx.scale(scale, scale);
    drawCropAt(ctx, plant.id, g, 0, 0, t * 0.2);
    ctx.restore();
    text(ctx, idx === 0 ? 'sown' : `night ${idx}`, cx, y + 87, { size: 8.5, align: 'center', color: PAL.inkSoft, font: SANS });
    if (k < 4) text(ctx, '›', cx + 21, y + 52, { size: 12, weight: 'bold', align: 'center', color: PAL.terracotta, font: SANS });
  });
  text(ctx, `${series.length - 1} nights · ${STAGE_LABELS[stageIndex(plant.growth)]}`, x + w - 8, y + 13, { size: 8.5, weight: 'bold', align: 'right', color: PAL.good, font: SANS, maxWidth: 92 });
}
