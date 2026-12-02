// Chafer grubs live in the subsoil, where you can see them in the cross-section. They chew roots
// (root crops lose health, other crops grow slower) until Ottilie digs them out.
export function rollGrubs(plot, rng, { season }) {
  if (plot.soil.grubs >= 2) return null;
  const p = season === 1 ? 0.03 : season === 2 ? 0.025 : 0.003;
  if (!rng.chance(p)) return null;
  plot.soil.grubs += 1;
  return { pest: 'grubs' };
}

export function grubsChewOvernight(plot) {
  const plant = plot.plant;
  if (!plant || plant.dead || plot.soil.grubs <= 0) return 0;
  const bite = plot.soil.grubs * 8;
  plant.health -= bite;
  plant.lastHarm = 'grubs';
  return bite;
}
