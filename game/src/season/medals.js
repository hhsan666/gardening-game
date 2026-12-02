// Medals for a season, each earned by a way of gardening the game rewards, and the comparison
// with the season before, so every season's reckoning says what improved.
const MEDALS = [
  { id: 'no-losses', name: 'Not a Leaf Lost', test: (s) => s.losses.length === 0 && Object.keys(s.harvested).length > 0 },
  { id: 'deep-soaker', name: 'Deep Soaker', test: (s) => s.waterPoured >= 60 },
  { id: 'variety', name: 'Six of a Kind', test: (s) => Object.keys(s.harvested).length >= 6 },
  { id: 'big-basket', name: 'Heavy Basket', test: (s, kg) => kg >= 3 },
  { id: 'trader', name: "Ferris's Favourite", test: (s) => s.coins >= 150 },
  { id: 'pest-free', name: 'Clean Leaves', test: (s) => Object.keys(s.harvested).length > 0 && !(s.troubles ?? []).some((t) => t.cause === 'aphids' || t.cause === 'slugs') },
];

/** Medals won this season: [{name, won}] for all of them, so the screen shows what is still to win. */
export function seasonMedals(stats, kg) {
  return MEDALS.map((m) => ({ id: m.id, name: m.name, won: m.test(stats, kg) }));
}

/** The kg picked in the previous season of this game, if there was one. */
export function previousSeasonKg(state) {
  const last = state.yearLog[state.yearLog.length - 1];
  return last ? last.kgTotal ?? null : null;
}
