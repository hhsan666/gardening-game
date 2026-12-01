// A wooden stake in each sown plot, written in pencil: the crop and its stage, and a dot of colour
// for how its roots are doing. Part of the garden, not a floating box.
import { cropById } from '../data/crops-catalog.js';
import { STAGE_LABELS, stageIndex } from '../crops/stages.js';
import { GROUND_Y } from '../garden/beds-layout.js';
import { text, SANS } from './text.js';
import { mix } from './palette.js';

export function drawStakeLabel(ctx, plot, night = 0) {
  const plant = plot.plant;
  if (!plant) return;
  const x = plot.x - 24;
  const y = GROUND_Y - 22;
  ctx.fillStyle = mix('#8a6a44', '#1d1c33', night * 0.5);
  ctx.fillRect(x + 10, y + 8, 3, 18);
  ctx.fillStyle = mix('#e9d4a6', '#1d1c33', night * 0.5);
  ctx.beginPath();
  ctx.moveTo(x - 2, y - 6);
  ctx.lineTo(x + 26, y - 6);
  ctx.lineTo(x + 26, y + 9);
  ctx.lineTo(x - 2, y + 9);
  ctx.closePath();
  ctx.fill();
  const crop = cropById(plant.id);
  const label = plant.dead ? 'lost' : STAGE_LABELS[stageIndex(plant.growth)];
  text(ctx, crop.name.split(' ')[0].slice(0, 7), x + 12, y + 0.5, { size: 7.5, weight: 'bold', align: 'center', color: '#3a2a1a', font: SANS });
  text(ctx, label, x + 12, y + 7.5, { size: 7, align: 'center', color: plant.dead ? '#a33' : '#4a3a2a', font: SANS });
}
