// A wooden stake in each sown plot, written in pencil: the crop and its stage, and a dot of colour
// for how its roots are doing. Part of the garden, not a floating box.
import { cropById } from '../data/crops-catalog.js';
import { STAGE_LABELS, stageIndex } from '../crops/stages.js';
import { GROUND_Y } from '../garden/beds-layout.js';
import { text, SANS } from './text.js';
import { mix } from './palette.js';

/** `daysLeft`: nights until ripe (Infinity: not this season), or undefined to leave it off. */
export function drawStakeLabel(ctx, plot, night = 0, daysLeft = undefined) {
  const plant = plot.plant;
  if (!plant) return;
  const x = plot.x - 24;
  const y = GROUND_Y - 22;
  // the board is wide enough for its pencil to be read even when the garden is seen small
  ctx.fillStyle = mix('#8a6a44', '#1d1c33', night * 0.5);
  ctx.fillRect(x + 10, y + 14, 3, 12);
  ctx.fillStyle = mix('#e9d4a6', '#1d1c33', night * 0.5);
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 12);
  ctx.lineTo(x + 40, y - 12);
  ctx.lineTo(x + 40, y + 14);
  ctx.lineTo(x - 16, y + 14);
  ctx.closePath();
  ctx.fill();
  const crop = cropById(plant.id);
  const stage = STAGE_LABELS[stageIndex(plant.growth)];
  const when = daysLeft === undefined ? '' : !Number.isFinite(daysLeft) || daysLeft > 20 ? ' · 20d+' : ` · ${daysLeft}d`;
  const label = plant.dead ? 'lost' : plant.growth >= 1 ? 'Ripe!' : `${stage}${when}`;
  text(ctx, crop.name.split(' ')[0].slice(0, 9), x + 12, y - 1.5, { size: 10, weight: 'bold', align: 'center', color: '#3a2a1a', font: SANS, maxWidth: 54 });
  text(ctx, label, x + 12, y + 10.5, { size: 9.5, weight: 'bold', align: 'center', color: plant.dead ? '#a33' : label === 'Ripe!' ? '#2f7a3a' : '#5a4a3a', font: SANS, maxWidth: 54 });
}
