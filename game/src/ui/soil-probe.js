// The soil probe: a brass rod pushed into the plot in focus, reading each layer's moisture, with
// the crop's root tip marked where it stops. Drawn in the cross-section itself.
import { LAYERS, moistureOf } from '../soil/soil-layers.js';
import { GROUND_Y, depthY, PLOT_W } from '../garden/beds-layout.js';
import { cropById } from '../data/crops-catalog.js';
import { rootDepthCm } from '../roots/root-depth.js';
import { text, measure, SANS, roundRect } from '../render/text.js';

export function drawSoilProbe(ctx, plot) {
  const x = plot.x + PLOT_W / 2 - 9;
  ctx.fillStyle = '#c9a04a';
  ctx.fillRect(x, GROUND_Y - 14, 3, depthY(58) - GROUND_Y + 14);
  ctx.fillStyle = '#e8c86a';
  ctx.beginPath(); ctx.arc(x + 1.5, GROUND_Y - 15, 4, 0, Math.PI * 2); ctx.fill();
  LAYERS.forEach((layer, i) => {
    const y = (depthY(layer.from) + depthY(layer.to)) / 2;
    const pct = Math.round(moistureOf(plot.soil, i) * 100);
    const label = i === 0 ? `${pct}% wet` : `${pct}%`; // the top reading says what the numbers are
    const w = i === 0 ? measure(ctx, label, 10, 'bold', SANS) + 10 : 30;
    ctx.fillStyle = 'rgba(25,30,40,0.78)';
    roundRect(ctx, x - w, y - 8, w, 15, 4);
    ctx.fill();
    text(ctx, label, x - w / 2, y + 3.5, { size: 10, weight: 'bold', align: 'center', color: pct >= 40 ? '#bfe6fa' : '#f6c08a', font: SANS });
  });
  if (plot.plant && !plot.plant.dead) {
    const d = rootDepthCm(cropById(plot.plant.id), plot.plant.growth);
    const y = depthY(d);
    ctx.strokeStyle = '#fff3c4';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 8, y); ctx.stroke();
    text(ctx, `roots ${d} cm`, x + 6, y - 4, { size: 9, weight: 'bold', color: '#fff3c4', font: SANS, shadow: 'rgba(0,0,0,0.6)' });
  }
}
