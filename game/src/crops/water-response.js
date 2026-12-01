// How a crop's growth answers the moisture around its roots. Inside its band it grows at full speed
// and a little faster near the middle (up to +20%); below the band it slows to nothing; above it the
// roots drown and growth halves.
export function waterGrowthFactor(crop, zoneMoisture) {
  const [lo, hi] = crop.wet;
  if (zoneMoisture < lo) return Math.max(0, Math.pow(zoneMoisture / lo, 1.4));
  if (zoneMoisture > hi) return Math.max(0.5, 1 - ((zoneMoisture - hi) / (1 - hi + 1e-6)) * 0.5);
  const mid = (lo + hi) / 2;
  const half = (hi - lo) / 2 || 1;
  return 1 + 0.2 * (1 - Math.abs(zoneMoisture - mid) / half);
}

/** A word for the root zone: parched, dry, good, wet or waterlogged. */
export function moistureWord(crop, zoneMoisture) {
  const [lo, hi] = crop.wet;
  if (zoneMoisture < lo * 0.5) return 'parched';
  if (zoneMoisture < lo) return 'dry';
  if (zoneMoisture > hi + 0.08) return 'waterlogged';
  if (zoneMoisture > hi) return 'wet';
  return 'just right';
}
