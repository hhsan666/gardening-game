// Roots grow down as the plant grows up: a seedling sips the top few centimetres, a fruiting tomato
// reaches 45 cm into the clay. Depth follows growth (0..1), so you can see it change day by day.
import { LAYERS } from '../soil/soil-layers.js';

export function rootDepthCm(crop, growth) {
  const g = Math.max(0, Math.min(1, growth));
  return Math.round(crop.root * (0.1 + 0.9 * Math.sqrt(g)));
}

/** How much of each layer the roots fill: 0..1 per layer, by how far into it they reach. */
export function layerReach(depthCm) {
  return LAYERS.map((layer) => {
    if (depthCm <= layer.from) return 0;
    return Math.min(1, (depthCm - layer.from) / (layer.to - layer.from));
  });
}

/** The names of the layers a root of this depth drinks from, e.g. "TOPSOIL + SUBSOIL". */
export function reachedLayerNames(depthCm) {
  return layerReach(depthCm)
    .map((r, i) => (r > 0.05 ? LAYERS[i].name : null))
    .filter(Boolean)
    .join(' + ');
}
