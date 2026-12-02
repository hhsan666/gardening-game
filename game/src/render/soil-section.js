// The cross-section: three layers of soil under the whole garden, drawn to scale (2.85 px a cm).
// Each plot's slice of each layer darkens with the water in it and shows beads of water, so you
// can watch a soak sink from the topsoil to the clay over two nights.
import { LAYERS, moistureOf } from '../soil/soil-layers.js';
import { GROUND_Y, SOIL_BOTTOM_Y, PLOT_W, depthY, bedSpan, BEDS } from '../garden/beds-layout.js';
import { PAL, mix, alpha } from './palette.js';
import { text, SANS } from './text.js';

const layerTop = (i) => depthY(LAYERS[i].from);
const layerBottom = (i) => depthY(LAYERS[i].to);

export function drawSoilSection(ctx, plots, { night = 0, highlight = -1, t = 0, waterOverride = null } = {}) {
  // ground under paths and margins: compact, drier soil
  for (let i = 0; i < LAYERS.length; i += 1) {
    ctx.fillStyle = mix(mix(PAL.layersDry[i], PAL.layersWet[i], 0.32), '#1a1626', night * 0.45);
    ctx.fillRect(0, layerTop(i), 1024, layerBottom(i) - layerTop(i));
  }
  // each plot's own slice, coloured by its water
  for (const plot of plots) {
    const x0 = plot.x - PLOT_W / 2;
    for (let i = 0; i < LAYERS.length; i += 1) {
      const water = waterOverride ? waterOverride[plot.index][i] : plot.soil.water[i];
      const m = Math.max(0, Math.min(1, water / LAYERS[i].cap));
      ctx.fillStyle = mix(mix(PAL.layersDry[i], PAL.layersWet[i], Math.pow(m, 0.85)), '#1a1626', night * 0.45);
      ctx.fillRect(x0, layerTop(i), PLOT_W, layerBottom(i) - layerTop(i));
      drawWaterBeads(ctx, x0, layerTop(i), PLOT_W, layerBottom(i) - layerTop(i), m, plot.index * 7 + i, t);
    }
    if (plot.index === highlight) {
      ctx.strokeStyle = 'rgba(255,246,214,0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(x0 + 1, GROUND_Y + 1, PLOT_W - 2, SOIL_BOTTOM_Y - GROUND_Y - 2);
      ctx.setLineDash([]);
    }
  }
  drawStrata(ctx, night);
  drawPebbles(ctx, night);
  drawBedEdges(ctx, night);
  drawSurface(ctx, night);
  drawDepthRuler(ctx);
}

function drawWaterBeads(ctx, x, y, w, h, m, seed, t) {
  const n = Math.round(m * m * 9);
  for (let k = 0; k < n; k += 1) {
    const s = (seed * 31 + k * 17) % 97;
    const bx = x + 6 + ((s * 13) % (w - 12));
    const by = y + 5 + ((s * 29 + k * 11) % Math.max(6, h - 10));
    const r = 1.6 + (s % 3) * 0.6;
    ctx.fillStyle = alpha(PAL.water, 0.55 + 0.3 * Math.sin(t * 2 + s));
    ctx.beginPath();
    ctx.ellipse(bx, by, r, r * 1.25, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStrata(ctx, night) {
  ctx.strokeStyle = alpha('#2a1c12', 0.35 + night * 0.2);
  ctx.lineWidth = 1.5;
  for (let i = 1; i < LAYERS.length; i += 1) {
    const y = layerTop(i);
    ctx.beginPath();
    for (let x = 0; x <= 1024; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.05 + i) * 1.5);
    ctx.stroke();
  }
}

function drawPebbles(ctx, night) {
  for (let k = 0; k < 42; k += 1) {
    const x = (k * 151) % 1024;
    const layer = k % 3;
    const y = layerTop(layer) + 6 + ((k * 37) % Math.max(8, layerBottom(layer) - layerTop(layer) - 10));
    ctx.fillStyle = mix(layer === 2 ? '#c9a48f' : '#bfae94', '#1a1626', night * 0.5);
    ctx.beginPath();
    ctx.ellipse(x, y, 2.5 + (k % 4), 1.8 + (k % 3) * 0.7, (k % 5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBedEdges(ctx, night) {
  for (let b = 0; b < BEDS; b += 1) {
    const [l, r] = bedSpan(b);
    for (const x of [l - 4, r]) {
      ctx.fillStyle = mix(PAL.wood, '#1a1626', night * 0.5);
      ctx.fillRect(x, GROUND_Y - 10, 5, 52);
      ctx.fillStyle = mix(PAL.woodDark, '#1a1626', night * 0.5);
      ctx.fillRect(x + 3.5, GROUND_Y - 10, 1.5, 52);
    }
    ctx.fillStyle = mix(PAL.wood, '#1a1626', night * 0.5);
    ctx.fillRect(l - 4, GROUND_Y - 10, r - l + 9, 4);
  }
}

function drawSurface(ctx, night) {
  ctx.fillStyle = mix(PAL.grassDark, '#1a1626', night * 0.5);
  ctx.fillRect(0, GROUND_Y - 3, 1024, 4);
  for (let x = 4; x < 1024; x += 9) {
    let inBed = false;
    for (let b = 0; b < BEDS; b += 1) { const [l, r] = bedSpan(b); if (x > l - 6 && x < r + 6) inBed = true; }
    if (inBed) continue;
    ctx.strokeStyle = mix(PAL.grass, '#1a1626', night * 0.5);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y - 1);
    ctx.lineTo(x - 2, GROUND_Y - 7 - (x % 5));
    ctx.moveTo(x + 2, GROUND_Y - 1);
    ctx.lineTo(x + 4, GROUND_Y - 6 - (x % 4));
    ctx.stroke();
  }
}

/** The ruler and layer names down the left margin. */
function drawDepthRuler(ctx) {
  const x = 6;
  LAYERS.forEach((layer, i) => {
    const y0 = layerTop(i);
    const y1 = layerBottom(i);
    ctx.fillStyle = 'rgba(251,246,234,0.88)';
    ctx.fillRect(x, y0 + 2, 70, 15);
    text(ctx, layer.name, x + 4, y0 + 13, { size: 10, weight: 'bold', color: PAL.ink, font: SANS });
    text(ctx, `${layer.from}–${layer.to} cm`, x + 4, y0 + 27, { size: 10, color: '#fbf6ea', font: SANS, shadow: 'rgba(0,0,0,0.5)' });
    ctx.strokeStyle = 'rgba(251,246,234,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 72, y0);
    ctx.lineTo(x + 72, y1);
    ctx.stroke();
  });
}

export function moistureLabel(plot, i) {
  return `${Math.round(moistureOf(plot.soil, i) * 100)}%`;
}
