// Fertility (0-100) is what a plot can feed. Hungry crops draw it down every night; peas and beans
// put nitrogen back, for themselves and the plots beside them; compost adds a barrowful at once.
const FEED_DRAW_PER_NIGHT = { heavy: 3, medium: 2, light: 1, fixer: -2 };

/** One night of feeding; `legumesBeside` counts legume neighbours. Returns the change. */
export function feedOvernight(soil, crop, legumesBeside = 0) {
  const before = soil.fert;
  const draw = crop ? FEED_DRAW_PER_NIGHT[crop.feed] ?? 1 : -0.5;
  soil.fert = clampFert(soil.fert - draw + legumesBeside * 1 + soil.worms * 0.3);
  return soil.fert - before;
}

export function addCompost(soil, amount = 20) {
  soil.fert = clampFert(soil.fert + amount);
  soil.worms = Math.min(6, soil.worms + 1);
}

/** Growth multiplier from fertility: 0.55 on spent soil up to 1.2 on rich soil. */
export function fertilityFactor(soil) {
  return Math.max(0.55, Math.min(1.2, 0.55 + (soil.fert / 100) * 0.75));
}

function clampFert(v) {
  return Math.max(0, Math.min(100, v));
}
