// Seeded randomness: the same seed always grows the same garden, weather and pests.
// mulberry32 — tiny, fast and good enough for a game; the state is one 32-bit integer we can save.
export function makeRng(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    /** A float in [lo, hi). */
    range: (lo, hi) => lo + (hi - lo) * next(),
    /** An integer in [lo, hi]. */
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    /** True with probability p. */
    chance: (p) => next() < p,
    /** One item of a list. */
    pick: (list) => list[Math.floor(next() * list.length)],
    /** One key of [key, weight] pairs, by weight. */
    weighted: (pairs) => {
      let r = next() * pairs.reduce((a, p) => a + p[1], 0);
      for (const [k, w] of pairs) { if ((r -= w) < 0) return k; }
      return pairs[pairs.length - 1][0];
    },
    get state() { return s; },
    set state(v) { s = v >>> 0; },
  };
}

/** A stable hash of a string to a 32-bit seed, so "day 4 of spring" always rolls the same dice. */
export function hashSeed(...parts) {
  let h = 2166136261;
  for (const ch of parts.join('|')) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
