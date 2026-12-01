// The copper watering can with its long spout and brass rose. A window in its side shows how much
// water is left. Drawn in the gardener's local frame; returns the rose's local position.
import { mix } from './palette.js';

export function drawWateringCan(ctx, hx, hy, tilt, can, night = 0) {
  const shade = (c) => mix(c, '#1d1c33', night * 0.5);
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(tilt);
  // handle arch over the hand
  ctx.strokeStyle = shade('#8a5428');
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(8, 4, 12, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  // body
  ctx.fillStyle = shade('#b8733a');
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.lineTo(22, 6);
  ctx.lineTo(24, 30);
  ctx.lineTo(-6, 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = shade('#d89a5a');
  ctx.fillRect(-2, 9, 4, 18);
  // water window
  const level = Math.max(0, Math.min(1, can.water / can.capacity));
  ctx.fillStyle = shade('#3a2a20');
  ctx.fillRect(13, 10, 6, 17);
  ctx.fillStyle = shade('#7cc4e8');
  ctx.fillRect(13.5, 10.5 + (1 - level) * 16, 5, level * 16);
  // spout and rose
  ctx.strokeStyle = shade('#a8652e');
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(22, 26);
  ctx.lineTo(46, 4);
  ctx.stroke();
  ctx.fillStyle = shade('#c9a04a');
  ctx.beginPath();
  ctx.ellipse(48, 2, 4, 7, 0.75, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // rose position in the gardener's frame
  const rx = 48 * Math.cos(tilt) - 2 * Math.sin(tilt);
  const ry = 48 * Math.sin(tilt) + 2 * Math.cos(tilt);
  return { x: hx + rx, y: hy + ry };
}
