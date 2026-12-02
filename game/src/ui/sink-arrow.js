// The blue arrow across the topsoil/subsoil line of the plot in focus: tonight's sinking, in mm.
import { depthY } from '../garden/beds-layout.js';
import { sinksTonightMm } from '../soil/water-sinks-overnight.js';
import { text, SANS } from '../render/text.js';

/** A blue arrow across the topsoil/subsoil line of the plot in focus: tonight's sinking, in mm. */
export function drawSinkArrow(ctx, plot) {
  const mm = sinksTonightMm(plot.soil);
  if (mm < 0.15) return;
  const x = plot.x - 14;
  const y0 = depthY(4);
  const y1 = depthY(20);
  ctx.strokeStyle = 'rgba(160,215,245,0.95)';
  ctx.fillStyle = 'rgba(160,215,245,0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1 - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 6, y1 - 8); ctx.lineTo(x + 6, y1 - 8); ctx.lineTo(x, y1); ctx.fill();
  text(ctx, `${mm.toFixed(1)} mm ↓`, x - 8, y1 - 2, { size: 9.5, weight: 'bold', align: 'right', color: '#e8f6ff', font: SANS, shadow: 'rgba(0,0,0,0.6)' });
}
