// Underloam's palette: loam browns that darken when wet, sage greens, terracotta and a copper can,
// over a soft chalk-blue sky. Parchment and ink for the interface, so the garden stays the hero.
export const PAL = {
  ink: '#2f261f',
  inkSoft: '#5a4a3c',
  parchment: '#f3e9d2',
  parchmentDark: '#e2d3b1',
  paper: '#fbf6ea',
  terracotta: '#c0603e',
  copper: '#b8733a',
  verdigris: '#4f9a8a',
  sage: '#7fa36a',
  leaf: '#5e9a45',
  leafDark: '#3d6f34',
  water: '#7cc4e8',
  waterDeep: '#3d86b8',
  waterLight: '#d6f0fb',
  good: '#3f8a4a',
  bad: '#c2452f',
  warn: '#d99a2b',
  gold: '#e6b43c',
  root: '#f0e3c4',
  rootShadow: '#b89f7a',
  wood: '#a8713f',
  woodDark: '#6e4626',
  grass: '#7fae58',
  grassDark: '#5d8a42',
  // dry and wet colours of the three layers: top loam, sandy subsoil, deep clay
  layersDry: ['#7a5638', '#a8825a', '#b47d64'],
  layersWet: ['#3e2a1c', '#5f4630', '#6d4a44'],
  path: '#9a7b5c',
  sky: ['#9cc8dc', '#f4e6c8'],
};

/** [r, g, b] of a '#rrggbb' or 'rgb(r,g,b)' colour. */
export function rgbOf(c) {
  if (c.startsWith('#')) {
    const p = parseInt(c.slice(1), 16);
    return [(p >> 16) & 255, (p >> 8) & 255, p & 255];
  }
  const m = c.match(/[\d.]+/g) ?? ['0', '0', '0'];
  return [Number(m[0]), Number(m[1]), Number(m[2])];
}

/** Mix two colours by f (0 = a, 1 = b). */
export function mix(a, b, f) {
  const pa = rgbOf(a);
  const pb = rgbOf(b);
  const ch = (k) => Math.round(pa[k] * (1 - f) + pb[k] * f);
  return `rgb(${ch(0)},${ch(1)},${ch(2)})`;
}

/** A colour with alpha. */
export function alpha(c, a) {
  const [r, g, b] = rgbOf(c);
  return `rgba(${r},${g},${b},${a})`;
}
