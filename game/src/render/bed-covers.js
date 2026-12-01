// What lies on top of a plot: straw mulch (keeps the topsoil from drying) and a fleece tunnel over
// a whole bed on a frost night.
import { GROUND_Y, PLOT_W, bedSpan, BEDS } from '../garden/beds-layout.js';

export function drawBedCovers(ctx, plots) {
  for (const plot of plots) {
    if (plot.soil.mulch <= 0) continue;
    ctx.strokeStyle = '#e2c26a';
    ctx.lineWidth = 1.6;
    for (let k = 0; k < 14; k += 1) {
      const x = plot.x - PLOT_W / 2 + 3 + ((k * 13 + plot.index * 5) % (PLOT_W - 6));
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y - 1);
      ctx.lineTo(x + ((k % 3) - 1) * 5, GROUND_Y - 4 - (k % 2) * 2);
      ctx.stroke();
    }
  }
  for (let b = 0; b < BEDS; b += 1) {
    const covered = plots.some((p) => p.bed === b && p.soil.fleece);
    if (!covered) continue;
    const [l, r] = bedSpan(b);
    ctx.fillStyle = 'rgba(244,248,252,0.42)';
    ctx.strokeStyle = 'rgba(200,215,230,0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(l, GROUND_Y);
    ctx.bezierCurveTo(l, GROUND_Y - 120, r, GROUND_Y - 120, r, GROUND_Y);
    ctx.fill();
    ctx.stroke();
  }
}
