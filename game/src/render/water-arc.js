// The pour itself: a translucent stream from the can's rose arcing down onto the plot, a fan of
// fine spray at the rose and a dark, spreading wet patch where it lands. Drawn under the flying
// drops (render/particles.js), so the arc reads even when the picture is small.
import { GROUND_Y } from '../garden/beds-layout.js';

export function drawPourStream(ctx, rose, targetX, t, strength = 1) {
  const midX = (rose.x + targetX) / 2;
  const midY = Math.min(rose.y, GROUND_Y) - 10;
  const wobble = Math.sin(t * 18) * 1.5;
  ctx.lineCap = 'round';
  for (const [w, a] of [[11, 0.18], [6, 0.35], [2.5, 0.75]]) {
    ctx.strokeStyle = `rgba(150,210,240,${a * strength})`;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(rose.x, rose.y);
    ctx.quadraticCurveTo(midX + wobble, midY, targetX, GROUND_Y - 2);
    ctx.stroke();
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
