// Small round portraits of the people of Underloam, drawn from their colours in data/characters.js:
// Old Hesper's white beard and flat cap, Ferris's baker's hat, Imelda's dark bun, Pim's red beret.
import { PEOPLE } from '../data/characters.js';

export function drawPortrait(ctx, who, x, y, r = 16) {
  const p = PEOPLE[who];
  if (!p) return;
  const c = p.colors;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#efe4c8';
  ctx.fill();
  ctx.clip();
  // shoulders
  ctx.fillStyle = c.coat;
  ctx.beginPath();
  ctx.ellipse(x, y + r * 1.05, r * 0.95, r * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  // face
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  ctx.arc(x, y + r * 0.05, r * 0.48, 0, Math.PI * 2);
  ctx.fill();
  // hair or beard
  ctx.fillStyle = c.hair;
  if (who === 'hesper') {
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.42, r * 0.42, r * 0.32, 0, 0, Math.PI);
    ctx.fill();
  } else if (who === 'imelda') {
    ctx.beginPath();
    ctx.arc(x, y - r * 0.42, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(x, y - r * 0.05, r * 0.5, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
  // hats
  ctx.fillStyle = c.hat;
  if (who === 'hesper') { ctx.fillRect(x - r * 0.55, y - r * 0.5, r * 1.1, r * 0.22); ctx.beginPath(); ctx.ellipse(x, y - r * 0.5, r * 0.5, r * 0.18, 0, Math.PI, Math.PI * 2); ctx.fill(); }
  if (who === 'ferris') { ctx.beginPath(); ctx.ellipse(x, y - r * 0.62, r * 0.42, r * 0.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x - r * 0.38, y - r * 0.55, r * 0.76, r * 0.16); }
  if (who === 'pim') { ctx.beginPath(); ctx.ellipse(x + r * 0.08, y - r * 0.45, r * 0.5, r * 0.18, -0.15, 0, Math.PI * 2); ctx.fill(); }
  if (who === 'ottilie') { ctx.beginPath(); ctx.ellipse(x, y - r * 0.38, r * 0.8, r * 0.16, 0, 0, Math.PI * 2); ctx.fill(); }
  // eyes and smile
  ctx.fillStyle = '#2f261f';
  ctx.beginPath(); ctx.arc(x - r * 0.17, y + r * 0.0, r * 0.06, 0, Math.PI * 2); ctx.arc(x + r * 0.17, y + r * 0.0, r * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a3a2a';
  ctx.lineWidth = Math.max(1, r * 0.07);
  ctx.beginPath(); ctx.arc(x, y + r * 0.12, r * 0.16, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#5a4a3c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}
