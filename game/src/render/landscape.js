// Behind the beds: the hill of Underloam with its village and windmill, hedges, a fence, the rain
// butt Ottilie fills the can from (its water level is real) and Ferris's stall under a striped awning.
import { SEASONS } from '../data/seasons.js';
import { PAL, mix } from './palette.js';
import { GROUND_Y, WATER_BUTT_X, STALL_X } from '../garden/beds-layout.js';
import { text, SANS } from './text.js';

export function drawHills(ctx, season, night, t) {
  const [far, near] = SEASONS[season].hills.map((c) => mix(c, '#1e2238', night * 0.7));
  ctx.fillStyle = mix(far, '#c9d3d8', 0.35);
  ctx.beginPath();
  ctx.moveTo(0, 300);
  for (let x = 0; x <= 1024; x += 32) ctx.lineTo(x, 250 + Math.sin(x * 0.006 + 1) * 26 + Math.sin(x * 0.017) * 8);
  ctx.lineTo(1024, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.fill();
  drawVillage(ctx, night, t);
  ctx.fillStyle = near;
  ctx.beginPath();
  ctx.moveTo(0, 320);
  for (let x = 0; x <= 1024; x += 24) ctx.lineTo(x, 302 + Math.sin(x * 0.009 + 3) * 16 + Math.sin(x * 0.031) * 4);
  ctx.lineTo(1024, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.fill();
  // hedgerow trees
  for (let i = 0; i < 9; i += 1) {
    const x = 60 + i * 118 + ((i * 37) % 30);
    const y = 306 + Math.sin(x * 0.009 + 3) * 14;
    ctx.fillStyle = mix(season === 2 ? '#b08a52' : season === 3 ? '#9aa19c' : '#7a9a7e', '#1e2238', night * 0.7);
    ctx.beginPath();
    ctx.ellipse(x, y - 14, 26, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 18, y - 6, 18, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // fence behind the beds
  ctx.strokeStyle = mix('#8a6a4a', '#1e2238', night * 0.6);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 34);
  ctx.lineTo(1024, GROUND_Y - 34);
  ctx.moveTo(0, GROUND_Y - 20);
  ctx.lineTo(1024, GROUND_Y - 20);
  ctx.stroke();
  for (let x = 12; x < 1024; x += 46) {
    ctx.fillStyle = mix('#9b7752', '#1e2238', night * 0.6);
    ctx.fillRect(x, GROUND_Y - 42, 5, 42);
  }
}

function drawVillage(ctx, night, t) {
  // a few roofs and a windmill on the brow of the hill
  const roofs = [[612, 232], [640, 226], [668, 236], [700, 230]];
  for (const [x, y] of roofs) {
    ctx.fillStyle = mix('#efe2c6', '#2a2a40', night * 0.7);
    ctx.fillRect(x - 10, y, 20, 14);
    ctx.fillStyle = mix('#b05a3c', '#2a2a40', night * 0.7);
    ctx.beginPath();
    ctx.moveTo(x - 13, y + 1);
    ctx.lineTo(x, y - 10);
    ctx.lineTo(x + 13, y + 1);
    ctx.fill();
    if (night > 0.4) { ctx.fillStyle = 'rgba(255,214,120,0.9)'; ctx.fillRect(x - 3, y + 5, 5, 5); }
  }
  const mx = 742;
  const my = 214;
  ctx.fillStyle = mix('#e9dcc0', '#2a2a40', night * 0.7);
  ctx.beginPath();
  ctx.moveTo(mx - 8, my + 26);
  ctx.lineTo(mx - 5, my);
  ctx.lineTo(mx + 5, my);
  ctx.lineTo(mx + 8, my + 26);
  ctx.fill();
  ctx.strokeStyle = mix('#7a5b3d', '#2a2a40', night * 0.7);
  ctx.lineWidth = 2;
  for (let k = 0; k < 4; k += 1) {
    const a = t * 0.6 + (k * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + Math.cos(a) * 18, my + Math.sin(a) * 18);
    ctx.stroke();
  }
}

/** The rain butt: a barrel whose painted gauge shows the litres it holds. */
export function drawRainButt(ctx, butt, night) {
  const x = WATER_BUTT_X;
  const top = GROUND_Y - 74;
  ctx.fillStyle = mix('#5d7a8a', '#1e2238', night * 0.5);
  ctx.fillRect(x - 22, top - 40, 6, 40); // downpipe from the shed roof
  ctx.fillStyle = mix('#6f8f9e', '#1e2238', night * 0.5);
  ctx.beginPath();
  ctx.ellipse(x, top, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = mix('#4f7486', '#1e2238', night * 0.5);
  ctx.fillRect(x - 24, top, 48, 74);
  const level = butt.water / butt.capacity;
  ctx.fillStyle = mix(PAL.waterDeep, '#1e2238', night * 0.5);
  ctx.fillRect(x - 18, top + 6 + (1 - level) * 62, 8, level * 62);
  ctx.strokeStyle = '#2c4250';
  ctx.lineWidth = 2;
  for (const yy of [top + 18, top + 56]) { ctx.beginPath(); ctx.moveTo(x - 24, yy); ctx.lineTo(x + 24, yy); ctx.stroke(); }
  text(ctx, `${Math.round(butt.water)} L`, x + 6, top + 44, { size: 11, weight: 'bold', color: '#eaf6fb', align: 'center', font: SANS });
  // the brass tap
  ctx.fillStyle = PAL.copper;
  ctx.fillRect(x + 22, top + 60, 10, 4);
}

/** Ferris's stall: striped awning, crates, and the seed rack. */
export function drawStall(ctx, night) {
  const x = STALL_X;
  const g = GROUND_Y;
  ctx.fillStyle = mix('#8a5a34', '#1e2238', night * 0.5);
  ctx.fillRect(x - 36, g - 96, 4, 96);
  ctx.fillRect(x + 32, g - 96, 4, 96);
  for (let k = 0; k < 6; k += 1) {
    ctx.fillStyle = mix(k % 2 ? '#f2ead8' : PAL.terracotta, '#1e2238', night * 0.5);
    ctx.beginPath();
    ctx.moveTo(x - 44 + k * 15, g - 104);
    ctx.lineTo(x - 29 + k * 15, g - 104);
    ctx.lineTo(x - 29 + k * 15, g - 88);
    ctx.quadraticCurveTo(x - 36.5 + k * 15, g - 82, x - 44 + k * 15, g - 88);
    ctx.fill();
  }
  ctx.fillStyle = mix('#b8864e', '#1e2238', night * 0.5);
  ctx.fillRect(x - 38, g - 40, 76, 40);
  ctx.fillStyle = mix('#e5c98d', '#1e2238', night * 0.5);
  ctx.fillRect(x - 38, g - 44, 76, 6);
  const produce = ['#e2483a', '#ee8a2a', '#8cc75a', '#8e1f45', '#f2d25a'];
  produce.forEach((c, k) => { ctx.fillStyle = mix(c, '#1e2238', night * 0.5); ctx.beginPath(); ctx.arc(x - 28 + k * 14, g - 48, 6, 0, Math.PI * 2); ctx.fill(); });
  text(ctx, 'STALL', x, g - 18, { size: 11, weight: 'bold', color: '#fff6e4', align: 'center' });
}
