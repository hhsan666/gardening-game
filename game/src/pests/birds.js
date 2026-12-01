// Wood pigeons take seed that has only just gone in. A scarecrow keeps them off.
export function rollBirds(plot, rng, { guarded }) {
  const plant = plot.plant;
  if (guarded || !plant || plant.dead || plant.growth > 0.12) return null;
  if (!rng.chance(0.04)) return null;
  plant.bird = true;
  plant.dead = { cause: 'birds', day: null };
  return { pest: 'birds' };
}
