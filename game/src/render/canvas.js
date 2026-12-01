// The canvas fills the window; the game draws in a fixed 1024x640 view, scaled to fit and centred,
// at the display's pixel density so lines stay crisp.
import { VIEW_W, VIEW_H } from '../core/input.js';

export function setupCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, ox: 0, oy: 0, dpr: 1 };
  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    view.dpr = dpr;
    view.scale = Math.min(w / VIEW_W, h / VIEW_H);
    view.ox = (w - VIEW_W * view.scale) / 2;
    view.oy = (h - VIEW_H * view.scale) / 2;
  };
  resize();
  window.addEventListener('resize', resize);
  return {
    ctx,
    view,
    /** Clear the letterbox and set the transform to view coordinates. */
    begin() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#1d1712';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(view.dpr * view.scale, 0, 0, view.dpr * view.scale, view.dpr * view.ox, view.dpr * view.oy);
      ctx.beginPath();
      ctx.rect(0, 0, VIEW_W, VIEW_H);
      ctx.clip();
    },
  };
}
