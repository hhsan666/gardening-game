// Small things that fly: water drops in an arc from the rose, splashes where they land, soil puffs
// when seed goes in, leaves and a coin glint when a crop is picked, rain and snow.
import { GROUND_Y } from '../garden/beds-layout.js';
import { PAL, alpha } from './palette.js';

export function createParticles() {
  return { list: [] };
}

export function emit(ps, p) {
  if (ps.list.length < 600) ps.list.push({ life: 1, age: 0, g: 520, ...p });
}

/** A stream of drops from the rose to a target x on the soil: launched to land there. */
export function emitWaterArc(ps, from, targetX, rng = Math.random) {
  for (let k = 0; k < 3; k += 1) {
    const flight = 0.32 + rng() * 0.08;
    const tx = targetX + (rng() - 0.5) * 22;
    const vx = (tx - from.x) / flight;
    const vy = (GROUND_Y - from.y - 0.5 * 520 * flight * flight) / flight;
    emit(ps, { kind: 'drop', x: from.x + (rng() - 0.5) * 4, y: from.y, vx, vy, life: flight + 0.05 });
  }
}

export function emitSplash(ps, x, y, n = 6, rng = Math.random) {
  for (let k = 0; k < n; k += 1) {
    emit(ps, { kind: 'splash', x, y, vx: (rng() - 0.5) * 120, vy: -60 - rng() * 110, life: 0.45 });
  }
}

export function emitDust(ps, x, y, n = 8, rng = Math.random) {
  for (let k = 0; k < n; k += 1) emit(ps, { kind: 'dust', x, y, vx: (rng() - 0.5) * 80, vy: -30 - rng() * 60, life: 0.6, g: 200 });
}

export function emitPick(ps, x, y, color, rng = Math.random) {
  for (let k = 0; k < 10; k += 1) emit(ps, { kind: 'leaf', x, y, vx: (rng() - 0.5) * 160, vy: -120 - rng() * 120, life: 0.8, color });
}

export function updateParticles(ps, dt, onLand) {
  for (const p of ps.list) {
    p.age += dt;
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'drop' && p.y >= GROUND_Y - 2) { p.age = p.life; if (onLand) onLand(p); }
    if ((p.kind === 'splash' || p.kind === 'dust') && p.y > GROUND_Y) { p.y = GROUND_Y; p.vy *= -0.3; p.vx *= 0.6; }
  }
  ps.list = ps.list.filter((p) => p.age < p.life);
}

export function drawParticles(ctx, ps) {
  for (const p of ps.list) {
    const a = 1 - p.age / p.life;
    if (p.kind === 'drop') {
      ctx.fillStyle = alpha(PAL.water, 0.9);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 2.6, 4.2, Math.atan2(p.vy, p.vx) + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillRect(p.x - 0.6, p.y - 1.6, 1.2, 1.2);
    } else if (p.kind === 'splash') {
      ctx.fillStyle = alpha(PAL.waterLight, a);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'dust') {
      ctx.fillStyle = `rgba(120,90,60,${a * 0.8})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'leaf') {
      ctx.fillStyle = p.color ?? PAL.leaf;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 3.5, 1.8, p.age * 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}
