// The light over the garden: a warm wash from where the sun stands and a soft darkening towards the
// corners, so the beds in the middle read as the lit stage. Drawn over the scene, under every label.
import { SOIL_BOTTOM_Y } from '../garden/beds-layout.js';
import { dayFraction } from '../core/day-clock.js';

const TOP = 40; // below the top bar

export function drawSceneLight(ctx, minutes, weatherId) {
  if (!['rain', 'storm', 'snow'].includes(weatherId)) {
    const f = dayFraction(minutes);
    const sx = 120 + f * 800;
    const sy = 230 - Math.sin(f * Math.PI) * 150;
    const warm = ctx.createRadialGradient(sx, sy, 20, sx, sy, 640);
    warm.addColorStop(0, 'rgba(255,236,190,0.14)');
    warm.addColorStop(1, 'rgba(255,236,190,0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, TOP, 1024, SOIL_BOTTOM_Y - TOP);
  }
  const corners = ctx.createRadialGradient(512, 300, 330, 512, 300, 700);
  corners.addColorStop(0, 'rgba(25,18,10,0)');
  corners.addColorStop(1, 'rgba(25,18,10,0.22)');
  ctx.fillStyle = corners;
  ctx.fillRect(0, TOP, 1024, SOIL_BOTTOM_Y - TOP);
}
