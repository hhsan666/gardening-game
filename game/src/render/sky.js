// The sky over the allotments: the season's colours, turned pink at dawn and amber at dusk,
// greyed by cloud and rain, with the sun on its arc and slow clouds.
import { SEASONS } from '../data/seasons.js';
import { mix } from './palette.js';
import { dayFraction } from '../core/day-clock.js';
import { GROUND_Y } from '../garden/beds-layout.js';

export function skyColours(season, minutes, weatherId, night = 0) {
  let [top, low] = SEASONS[season].sky;
  const f = dayFraction(minutes);
  if (f < 0.12) { top = mix(top, '#c9a7c9', (0.12 - f) * 5); low = mix(low, '#f6c1a0', (0.12 - f) * 6); }
  if (f > 0.8) { top = mix(top, '#7a6aa0', (f - 0.8) * 4); low = mix(low, '#f0a06a', (f - 0.8) * 4.5); }
  if (['cloud', 'rain', 'storm', 'snow'].includes(weatherId)) {
    const g = weatherId === 'cloud' ? 0.35 : 0.55;
    top = mix(top, '#8d97a3', g);
    low = mix(low, '#c9c6c0', g);
  }
  if (night > 0) { top = mix(top, '#1b2240', night); low = mix(low, '#41405f', night); }
  return [top, low];
}

export function drawSky(ctx, { season, minutes, weatherId, night = 0 }, t) {
  const [top, low] = skyColours(season, minutes, weatherId, night);
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, top);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, GROUND_Y);

  const f = dayFraction(minutes);
  if (night < 0.5 && !['rain', 'storm', 'snow'].includes(weatherId)) {
    const sx = 120 + f * 800;
    const sy = 230 - Math.sin(f * Math.PI) * 150;
    const glow = ctx.createRadialGradient(sx, sy, 6, sx, sy, 70);
    glow.addColorStop(0, 'rgba(255,244,214,0.9)');
    glow.addColorStop(1, 'rgba(255,244,214,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 70, sy - 70, 140, 140);
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(sx, sy, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  if (night > 0.5) {
    ctx.fillStyle = `rgba(255,250,230,${(night - 0.5) * 1.6})`;
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 197) % 1024;
      const y = 50 + ((i * 89) % 220);
      ctx.fillRect(x, y, 1.6, 1.6);
    }
    ctx.beginPath();
    ctx.arc(860, 110, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#f4efd8';
    ctx.fill();
  }
  drawClouds(ctx, weatherId, t, night);
}

function drawClouds(ctx, weatherId, t, night) {
  const n = weatherId === 'sun' || weatherId === 'heat' ? 3 : weatherId === 'cloud' ? 6 : 8;
  const shade = ['rain', 'storm'].includes(weatherId) ? '#9aa1ab' : weatherId === 'snow' ? '#e3e6ea' : '#ffffff';
  for (let i = 0; i < n; i += 1) {
    const x = ((i * 233 + t * (6 + i)) % 1300) - 140;
    const y = 70 + ((i * 53) % 110);
    const s = 0.7 + ((i * 37) % 10) / 14;
    ctx.globalAlpha = (0.75 - night * 0.5) * (weatherId === 'sun' ? 0.7 : 0.9);
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.ellipse(x, y, 46 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 26 * s, y - 9 * s, 30 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 24 * s, y - 5 * s, 24 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
