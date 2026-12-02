// The pour itself: a translucent stream from the can's rose arcing down onto the plot, a fan of
// fine spray at the rose and a dark, spreading wet patch where it lands. Drawn under the flying
// drops (render/particles.js), so the arc reads even when the picture is small.
import { GROUND_Y } from '../garden/beds-layout.js';

export function drawPourStream(ctx, rose, targetX, t, strength = 1) {
  const midX = (rose.x + targetX) / 2;
  const midY = Math.min(rose.y, GROUND_Y) - 10;
  const wobble = Math.sin(t * 18) * 1.5;
  ctx.lineCap = 'round';
  // a glow, a blue body and a bright core, so the stream reads at a glance even when small
  for (const [w, colour] of [[13, `rgba(170,220,245,${0.28 * strength})`], [7, `rgba(70,155,215,${0.7 * strength})`], [2.6, `rgba(232,248,255,${0.95 * strength})`]]) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(rose.x, rose.y);
    ctx.quadraticCurveTo(midX + wobble, midY, targetX, GROUND_Y - 2);
    ctx.stroke();
  }
  // drops riding down the arc
  const at = (u) => {
    const v = 1 - u;
    return [v * v * rose.x + 2 * v * u * (midX + wobble) + u * u * targetX, v * v * rose.y + 2 * v * u * midY + u * u * (GROUND_Y - 2)];
  };
  for (let k = 0; k < 5; k += 1) {
    const u = (k / 5 + t * 1.6) % 1;
    const [dx, dy] = at(u);
    ctx.fillStyle = `rgba(60,145,210,${0.9 * strength})`;
    ctx.beginPath(); ctx.arc(dx + 3, dy, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(245,252,255,${strength})`;
    ctx.beginPath(); ctx.arc(dx + 2.3, dy - 0.8, 0.9, 0, Math.PI * 2); ctx.fill();
  }
  // a crown of splash where it lands
  ctx.fillStyle = `rgba(200,236,252,${0.9 * strength})`;
  for (let k = 0; k < 7; k += 1) {
    const a = Math.PI * (0.15 + k * 0.117);
    const r = 7 + ((k * 3 + Math.floor(t * 24)) % 5);
    ctx.beginPath(); ctx.arc(targetX - Math.cos(a) * r, GROUND_Y - 3 - Math.sin(a) * r * 0.8, 1.7, 0, Math.PI * 2); ctx.fill();
  }
  // spray fan at the rose
  ctx.fillStyle = `rgba(220,242,252,${0.8 * strength})`;
  for (let k = 0; k < 7; k += 1) {
    const a = 0.35 + k * 0.13;
    const r = 6 + ((k * 5 + Math.floor(t * 30)) % 7);
    ctx.beginPath();
    ctx.arc(rose.x + Math.cos(a) * r, rose.y + Math.sin(a) * r, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // the wet patch spreading on the soil
  const spread = 16 + Math.sin(t * 6) * 2;
  const g = ctx.createRadialGradient(targetX, GROUND_Y, 2, targetX, GROUND_Y, spread * 1.6);
  g.addColorStop(0, `rgba(40,25,15,${0.55 * strength})`);
  g.addColorStop(1, 'rgba(40,25,15,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(targetX, GROUND_Y + 2, spread * 1.6, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}
