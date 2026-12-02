// Falling rain and snow over the scene, frost rime on the ground on frost mornings, and on the evening
// before a frost the cold arriving: a blue wash low over the beds and ice beginning on the tender crops.
import { GROUND_Y } from '../garden/beds-layout.js';
import { cropById } from '../data/crops-catalog.js';
import { weatherIcon } from '../ui/icons.js';

export function drawWeatherFx(ctx, weatherId, t, intensity = 1) {
  if (weatherId === 'rain' || weatherId === 'storm') {
    const n = (weatherId === 'storm' ? 140 : 80) * intensity;
    ctx.strokeStyle = 'rgba(200,225,245,0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < n; i += 1) {
      const x = (i * 97 + t * 260) % 1060 - 20;
      const y = (i * 53 + t * 620) % (GROUND_Y + 10);
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 12);
    }
    ctx.stroke();
  }
  if (weatherId === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 90 * intensity; i += 1) {
      const x = (i * 83 + Math.sin(t + i) * 20 + t * 20) % 1024;
      const y = (i * 41 + t * 60) % (GROUND_Y + 4);
      ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (weatherId === 'frost' || weatherId === 'snow') {
    ctx.fillStyle = 'rgba(236,244,252,0.75)';
    ctx.fillRect(0, GROUND_Y - 4, 1024, 5);
  }
}

/** The evening before a frost night; `k` 0..1 grows as the evening draws in. */
export function drawFrostComing(ctx, plots, t, k) {
  if (k <= 0) return;
  const wash = ctx.createLinearGradient(0, GROUND_Y - 170, 0, GROUND_Y + 4);
  wash.addColorStop(0, 'rgba(190,215,240,0)');
  wash.addColorStop(1, `rgba(190,215,240,${0.22 * k})`);
  ctx.fillStyle = wash;
  ctx.fillRect(0, GROUND_Y - 170, 1024, 174);
  ctx.fillStyle = `rgba(236,244,252,${0.45 * k})`;
  ctx.fillRect(0, GROUND_Y - 3, 1024, 3);
  // ice starting on the leaves of the crops that will not survive it
  ctx.strokeStyle = `rgba(240,248,255,${0.9 * k})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const p of plots) {
    if (!p.plant || p.plant.dead || !cropById(p.plant.id).tender) continue;
    for (let i = 0; i < 9; i += 1) {
      const x = p.x + Math.sin(p.index * 7.1 + i * 2.3) * 22;
      const y = GROUND_Y - 6 - ((i * 37 + p.index * 11) % 48);
      const r = 2 + 1.2 * Math.max(0, Math.sin(t * 2.4 + i + p.index));
      ctx.moveTo(x - r, y); ctx.lineTo(x + r, y);
      ctx.moveTo(x, y - r); ctx.lineTo(x, y + r);
    }
  }
  ctx.stroke();
  // a snowflake over each crop the frost will kill, so the evening's choice points at the beds
  for (const p of plots) {
    if (!p.plant || p.plant.dead || !cropById(p.plant.id).tender) continue;
    const bx = p.x + 6;
    const by = GROUND_Y - 47 - Math.sin(t * 2 + p.index) * 1.2;
    ctx.fillStyle = `rgba(240,248,255,${0.92 * k})`;
    ctx.strokeStyle = `rgba(90,160,216,${k})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(bx, by, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    weatherIcon(ctx, 'frost', bx, by, 0.72);
  }
}
