// Life in and over the garden: earthworms in damp soil (more worms, faster drainage), chafer grubs
// curled in the subsoil (click to dig them out), and bees visiting flowers on warm days.
import { depthY, PLOT_W } from '../garden/beds-layout.js';

export function drawWorms(ctx, plots, t, night = 0) {
  ctx.lineCap = 'round';
  for (const plot of plots) {
    for (let w = 0; w < Math.min(4, plot.soil.worms); w += 1) {
      const x = plot.x - PLOT_W / 2 + 10 + ((plot.index * 19 + w * 23) % (PLOT_W - 20));
      const y = depthY(8 + ((plot.index * 7 + w * 11) % 20));
      const wig = Math.sin(t * 2 + w + plot.index) * 2;
      ctx.strokeStyle = night > 0.5 ? '#a07a7a' : '#d98a8a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x - 7, y + wig);
      ctx.quadraticCurveTo(x, y - 3 - wig, x + 7, y + wig * 0.5);
      ctx.stroke();
    }
  }
}

export function drawGrubs(ctx, plots, t) {
  for (const plot of plots) {
    for (let g = 0; g < plot.soil.grubs; g += 1) {
      const x = plot.x - 12 + g * 20;
      const y = depthY(20 + g * 5);
      ctx.strokeStyle = '#f1ead8';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(x, y, 6, Math.PI * 0.2 + Math.sin(t * 3) * 0.1, Math.PI * 1.7);
      ctx.stroke();
      ctx.fillStyle = '#b5652a';
      ctx.beginPath();
      ctx.arc(x + 5, y - 4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawBees(ctx, plots, t, season, weatherId) {
  if (season === 3 || ['rain', 'storm', 'snow'].includes(weatherId)) return;
  const flowering = plots.filter((p) => p.plant && !p.plant.dead && p.plant.growth >= 0.7);
  flowering.slice(0, 4).forEach((p, k) => {
    const bx = p.x + Math.sin(t * 2.3 + k) * 18;
    const by = 300 - k * 14 + Math.cos(t * 3.1 + k) * 10;
    ctx.fillStyle = '#f2c23a';
    ctx.beginPath(); ctx.ellipse(bx, by, 4, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(bx - 1, by - 3, 1.6, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(bx - 1, by - 4, 3, 2, -0.5 + Math.sin(t * 30) * 0.3, 0, Math.PI * 2); ctx.fill();
  });
}
