// Automatic check for overlapping text on the game's canvas, used by the capture and the screens tour.
// A probe wraps the 2D context for exactly one frame: every fillText is recorded with its ink box
// (measureText's actual bounds, the font, the alignment, maxWidth squeezing and the transform), and
// every opaque fill (fillRect, or fill() of a path, with the path's bounds). Text that a later opaque
// fill covers is hidden and left out; the visible text boxes are then compared pairwise.
//
//   const { installTextProbe, textIssues } = require('./text-overlap.cjs');
//   await installTextProbe(browserContext);           // before the page loads
//   const { overlaps, offCanvas } = await textIssues(page);

const VIEW_W = 1024;
const VIEW_H = 640;

/** Runs in the page before the game: wraps requestAnimationFrame and the canvas drawing calls. */
function probe() {
  const P = { arm: false, rec: false, done: false, texts: [], fills: [], order: 0 };
  window.__textProbe = P;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf((t) => {
    if (!P.arm) { cb(t); return; }
    P.arm = false; P.rec = true; P.texts = []; P.fills = []; P.order = 0;
    try { cb(t); } finally { P.rec = false; P.done = true; }
  });
  const C = CanvasRenderingContext2D.prototype;
  const view = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const s = Math.min(window.innerWidth / 1024, window.innerHeight / 640);
    return { k: dpr * s, ox: dpr * (window.innerWidth - 1024 * s) / 2, oy: dpr * (window.innerHeight - 640 * s) / 2 };
  };
  const toView = (ctx, x, y) => {
    const m = ctx.getTransform();
    const v = view();
    return [((m.a * x + m.c * y + m.e) - v.ox) / v.k, ((m.b * x + m.d * y + m.f) - v.oy) / v.k];
  };
  const opaque = (ctx) => {
    if (ctx.globalAlpha < 0.9) return false;
    const s = ctx.fillStyle;
    if (typeof s !== 'string') return false; // a gradient or pattern may be see-through: never counts as hiding text
    const rgba = s.match(/^rgba\(([^)]+)\)$/);
    if (rgba) return Number(rgba[1].split(',')[3]) >= 0.9;
    if (/^#[0-9a-f]{8}$/i.test(s)) return parseInt(s.slice(7), 16) >= 230;
    return true;
  };
  const grow = (ctx, x, y) => {
    const [vx, vy] = toView(ctx, x, y);
    const b = ctx.__pathBox || (ctx.__pathBox = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity });
    b.x0 = Math.min(b.x0, vx); b.y0 = Math.min(b.y0, vy); b.x1 = Math.max(b.x1, vx); b.y1 = Math.max(b.y1, vy);
  };
  const wrap = (name, before) => {
    const orig = C[name];
    C[name] = function wrapped(...args) { if (P.rec) before(this, ...args); return orig.apply(this, args); };
  };
  wrap('beginPath', (ctx) => { ctx.__pathBox = null; });
  wrap('moveTo', (ctx, x, y) => grow(ctx, x, y));
  wrap('lineTo', (ctx, x, y) => grow(ctx, x, y));
  wrap('quadraticCurveTo', (ctx, cx, cy, x, y) => { grow(ctx, cx, cy); grow(ctx, x, y); });
  wrap('bezierCurveTo', (ctx, ax, ay, bx, by, x, y) => { grow(ctx, ax, ay); grow(ctx, bx, by); grow(ctx, x, y); });
  wrap('rect', (ctx, x, y, w, h) => { grow(ctx, x, y); grow(ctx, x + w, y + h); });
  if (C.roundRect) wrap('roundRect', (ctx, x, y, w, h) => { grow(ctx, x, y); grow(ctx, x + w, y + h); });
  wrap('arcTo', (ctx, ax, ay, bx, by) => { grow(ctx, ax, ay); grow(ctx, bx, by); });
  wrap('arc', (ctx, x, y, r) => { grow(ctx, x - r, y - r); grow(ctx, x + r, y + r); });
  wrap('ellipse', (ctx, x, y, rx, ry) => { const r = Math.max(rx, ry); grow(ctx, x - r, y - r); grow(ctx, x + r, y + r); });
  const pushFill = (ctx, b) => {
    if (!b || !opaque(ctx)) return;
    if ((b.x1 - b.x0) * (b.y1 - b.y0) < 40) return; // too small to hide a word
    P.fills.push({ x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1, order: P.order++ });
  };
  wrap('fill', (ctx, path) => { if (!(path instanceof Path2D)) pushFill(ctx, ctx.__pathBox); });
  wrap('fillRect', (ctx, x, y, w, h) => {
    const [ax, ay] = toView(ctx, x, y);
    const [bx, by] = toView(ctx, x + w, y + h);
    pushFill(ctx, { x0: Math.min(ax, bx), y0: Math.min(ay, by), x1: Math.max(ax, bx), y1: Math.max(ay, by) });
  });
  wrap('fillText', (ctx, str, x, y, maxWidth) => {
    const s = String(str);
    if (!s.trim() || ctx.globalAlpha < 0.15) return;
    const m = ctx.measureText(s);
    const squeeze = maxWidth != null && m.width > maxWidth ? maxWidth / m.width : 1;
    const corners = [
      toView(ctx, x - m.actualBoundingBoxLeft * squeeze, y - m.actualBoundingBoxAscent),
      toView(ctx, x + m.actualBoundingBoxRight * squeeze, y + m.actualBoundingBoxDescent),
    ];
    P.texts.push({
      s,
      x0: Math.min(corners[0][0], corners[1][0]), y0: Math.min(corners[0][1], corners[1][1]),
      x1: Math.max(corners[0][0], corners[1][0]), y1: Math.max(corners[0][1], corners[1][1]),
      order: P.order++,
    });
  });
}

const area = (b) => Math.max(0, b.x1 - b.x0) * Math.max(0, b.y1 - b.y0);
const meet = (a, b) => ({ x0: Math.max(a.x0, b.x0), y0: Math.max(a.y0, b.y0), x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1) });

/** Text pairs that overlap, and text that runs off the 1024x640 view, in one drawn frame. */
function analyse({ texts, fills }) {
  // a shadow is the same words drawn a pixel or two away just before them: keep the words themselves
  const kept = texts.filter((t, i) => !texts.some((u, j) => j > i && u.s === t.s && Math.abs(u.x0 - t.x0) <= 2.5 && Math.abs(u.y0 - t.y0) <= 2.5));
  const coveredBy = (t) => fills.filter((f) => f.order > t.order && area(meet(f, t)) >= 0.9 * area(t));
  const visible = kept.filter((t) => coveredBy(t).length === 0);
  // words hidden under something small drawn after them (a leaf, a pebble) rather than under a panel
  const covered = kept.filter((t) => { const c = coveredBy(t); return c.length > 0 && c.every((f) => area(f) < 15000); })
    .map((t) => ({ s: t.s.slice(0, 48), at: [Math.round(t.x0), Math.round(t.y0)] }));
  const overlaps = [];
  for (let i = 0; i < visible.length; i += 1) {
    for (let j = i + 1; j < visible.length; j += 1) {
      const a = visible[i];
      const b = visible[j];
      const m = meet(a, b);
      const w = m.x1 - m.x0;
      const h = m.y1 - m.y0;
      if (w >= 1.5 && h >= 1.5 && w * h >= 6) {
        // a later opaque fill between the two that covers the meeting area separates them
        const lo = Math.min(a.order, b.order);
        const hi = Math.max(a.order, b.order);
        if (fills.some((f) => f.order > lo && f.order < hi && area(meet(f, m)) >= 0.9 * area(m))) continue;
        overlaps.push({ a: a.s.slice(0, 48), b: b.s.slice(0, 48), at: [Math.round(m.x0), Math.round(m.y0)], size: [Math.round(w), Math.round(h)] });
      }
    }
  }
  const offCanvas = visible.filter((t) => t.x0 < -1 || t.y0 < -1 || t.x1 > VIEW_W + 1 || t.y1 > VIEW_H + 1)
    .map((t) => ({ s: t.s.slice(0, 48), box: [Math.round(t.x0), Math.round(t.y0), Math.round(t.x1), Math.round(t.y1)] }));
  return { texts: visible.length, hidden: kept.length - visible.length, overlaps, offCanvas, covered };
}

async function installTextProbe(context) {
  await context.addInitScript(probe);
}

/** Record the next frame the game draws and report its text overlaps. */
async function textIssues(page) {
  await page.evaluate(() => { window.__textProbe.done = false; window.__textProbe.arm = true; });
  for (let k = 0; k < 300; k += 1) {
    if (await page.evaluate(() => window.__textProbe.done)) break;
    await page.waitForTimeout(10);
  }
  const frame = await page.evaluate(() => ({ texts: window.__textProbe.texts, fills: window.__textProbe.fills }));
  return analyse(frame);
}

module.exports = { installTextProbe, textIssues, analyse };
