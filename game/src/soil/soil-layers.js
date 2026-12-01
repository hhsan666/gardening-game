// The three layers of the cross-section. Water is kept in millimetres per layer; a layer's moisture
// is its water over its capacity. `keep` is the share a layer holds on to and never passes down.
export const LAYERS = [
  { id: 'top', name: 'TOPSOIL', from: 0, to: 12, cap: 12, keep: 0.35 },
  { id: 'sub', name: 'SUBSOIL', from: 12, to: 30, cap: 18, keep: 0.4 },
  { id: 'deep', name: 'DEEP CLAY', from: 30, to: 60, cap: 30, keep: 0.5 },
];

/** One litre from the can wets a plot's topsoil by this many millimetres. */
export const MM_PER_LITRE = 4;

/** A fresh plot's soil: moisture fractions per layer become millimetres. */
export function newSoil(startFractions, fertility = 60) {
  return {
    water: LAYERS.map((layer, i) => layer.cap * startFractions[i]),
    fert: fertility,
    mulch: 0,
    worms: 1,
    fleece: false,
    grubs: 0,
  };
}

/** Moisture of layer i as a fraction 0..1. */
export function moistureOf(soil, i) {
  return Math.max(0, Math.min(1, soil.water[i] / LAYERS[i].cap));
}

/** All three moistures as whole percentages, for labels. */
export function moisturePercents(soil) {
  return LAYERS.map((_, i) => Math.round(moistureOf(soil, i) * 100));
}
