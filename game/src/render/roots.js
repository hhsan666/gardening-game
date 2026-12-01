// Roots in the cross-section: a tap root down to the plant's real depth (cm, to scale) with side
// roots spreading into each layer it reaches. The tip glows while the roots find water, so you can
// see which layer a crop is drinking from tonight.
import { GROUND_Y, depthY } from '../garden/beds-layout.js';
import { PAL, alpha } from './palette.js';

export function drawRoots(ctx, x, depthCm, { seed = 1, thirsty = false, t = 0, night = 0 } = {}) {
  const bottom = depthY(depthCm);
  const len = bottom - GROUND_Y;
  if (len < 3) return;
  ctx.strokeStyle = alpha(PAL.root, 0.9 - night * 0.3);
  ctx.lineCap = 'round';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y);
  for (let i = 1; i <= 10; i += 1) {
    const f = i / 10;
    ctx.lineTo(x + Math.sin(f * 6 + seed) * 3 * f, GROUND_Y + len * f);
  }
  ctx.stroke();
  ctx.lineWidth = 1;
  const branches = Math.max(2, Math.round(len / 10));
  for (let b = 0; b < branches; b += 1) {
    const f = (b + 0.6) / (branches + 0.4);
    const sy = GROUND_Y + len * f;
    const side = (b + seed) % 2 ? 1 : -1;
    const reach = (8 + ((b * 7 + seed) % 10)) * (1 - f * 0.4);
    ctx.beginPath();
    ctx.moveTo(x + Math.sin(f * 6 + seed) * 3 * f, sy);
    ctx.quadraticCurveTo(x + side * reach * 0.6, sy + 3, x + side * reach, sy + 9);
    ctx.stroke();
  }
  const tipX = x + Math.sin(6 + seed) * 3;
  ctx.fillStyle = thirsty ? alpha('#e06a4a', 0.6 + 0.3 * Math.sin(t * 4)) : alpha(PAL.waterLight, 0.85);
  ctx.beginPath();
  ctx.arc(tipX, bottom, thirsty ? 3.5 : 2.6, 0, Math.PI * 2);
  ctx.fill();
}
