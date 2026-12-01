// Ottilie Furrow, drawn side-on: straw hat, auburn braid, terracotta dungarees, green boots, and
// the copper watering can in her hand. Poses: idle, walk, pour (can tipped, rose down), plant
// (crouched), pick (arms up with a lift) and refill.
import { PEOPLE } from '../data/characters.js';
import { GROUND_Y } from '../garden/beds-layout.js';
import { drawWateringCan } from './watering-can.js';
import { mix } from './palette.js';

const C = PEOPLE.ottilie.colors;
/** Ottilie is drawn a little larger than life so she reads at a glance beside the beds. */
const SCALE = 1.22;

/** Returns the position of the can's rose (for the water arc) after drawing. */
export function drawGardener(ctx, player, canState, t, night = 0) {
  const x = player.x;
  const f = player.facing;
  const pose = player.pose;
  const shade = (c) => mix(c, '#1d1c33', night * 0.55);
  const walk = pose === 'walk' ? Math.sin(player.walkT * 10) : 0;
  const crouch = pose === 'plant' ? 16 : pose === 'pick' ? 6 : 0;
  const foot = GROUND_Y - 2;
  const hip = foot - 52 + crouch;
  const shoulder = hip - 44;
  const head = shoulder - 20;

  ctx.save();
  ctx.translate(x, foot);
  ctx.scale(f * SCALE, SCALE);
  ctx.translate(0, -foot);
  // legs and boots
  const legs = [[-5, walk * 6], [5, -walk * 6]];
  for (const [ox, sw] of legs) {
    ctx.strokeStyle = shade('#6a4a3a');
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ox * 0.6, hip);
    ctx.lineTo(ox + sw, foot - 12);
    ctx.stroke();
    ctx.fillStyle = shade('#3f6a4a');
    ctx.beginPath();
    ctx.ellipse(ox + sw + 3, foot - 6, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // body: shirt and dungarees
  ctx.fillStyle = shade('#efe3c8');
  ctx.beginPath();
  ctx.ellipse(0, shoulder + 14, 15, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade(C.coat);
  ctx.beginPath();
  ctx.moveTo(-14, shoulder + 16);
  ctx.lineTo(14, shoulder + 16);
  ctx.lineTo(16, hip + 6);
  ctx.lineTo(-16, hip + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-9, shoulder + 2, 4, 16);
  ctx.fillRect(5, shoulder + 2, 4, 16);
  ctx.fillStyle = shade('#e3b347');
  ctx.beginPath(); ctx.arc(-7, shoulder + 17, 2, 0, Math.PI * 2); ctx.arc(7, shoulder + 17, 2, 0, Math.PI * 2); ctx.fill();
  // back arm
  ctx.strokeStyle = shade('#e2d4b6');
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-6, shoulder + 6);
  ctx.lineTo(-12 - walk * 4, shoulder + 30);
  ctx.stroke();
  // head, hair braid, hat
  ctx.fillStyle = shade(C.skin);
  ctx.beginPath(); ctx.arc(2, head, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade(C.hair);
  ctx.beginPath(); ctx.arc(-3, head - 2, 11, Math.PI * 0.55, Math.PI * 1.6); ctx.fill();
  ctx.strokeStyle = shade(C.hair);
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-9, head + 2); ctx.quadraticCurveTo(-16, head + 14, -12, head + 26 + walk * 2); ctx.stroke();
  ctx.fillStyle = shade('#3a2a20');
  ctx.beginPath(); ctx.arc(7, head - 1, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade('#d97a5a');
  ctx.beginPath(); ctx.arc(9, head + 4, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade(C.hat);
  ctx.beginPath(); ctx.ellipse(1, head - 9, 21, 5, -0.05, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, head - 14, 11, 8, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade('#c0603e');
  ctx.fillRect(-11, head - 13, 22, 3);

  // front arm holding the can
  let rose = null;
  const handX = pose === 'pour' ? 22 : pose === 'plant' ? 14 : 16;
  const handY = pose === 'pour' ? shoulder + 8 : pose === 'pick' ? shoulder - 6 : shoulder + 26;
  ctx.strokeStyle = shade('#efe3c8');
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(6, shoulder + 6);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  ctx.fillStyle = shade(C.skin);
  ctx.beginPath(); ctx.arc(handX, handY, 4, 0, Math.PI * 2); ctx.fill();
  if (pose !== 'plant' && pose !== 'pick') {
    const tilt = pose === 'pour' ? 0.62 : pose === 'refill' ? -0.2 : 0.05;
    rose = drawWateringCan(ctx, handX, handY, tilt, canState, night);
  } else if (pose === 'plant') {
    ctx.fillStyle = shade('#e8d6a8');
    ctx.beginPath(); ctx.arc(handX + 3, handY + 4, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  return rose ? { x: x + rose.x * f * SCALE, y: foot + (rose.y - foot) * SCALE } : null;
}
