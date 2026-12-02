// Stress the plant remembers between nights. Two dry nights in a row wilt it, three kill it; roots
// that sit waterlogged rot. Every loss is written down with its cause and the numbers behind it, so
// the season's end can say what went wrong and how to fix it.
export function stressOvernight(plot, crop, zone, supplyShare, day) {
  const plant = plot.plant;
  const [lo, hi] = crop.wet;
  const losses = [];
  if (zone < lo * 0.6 || supplyShare < 0.5) {
    plant.dryNights += 1;
    plant.health -= plant.dryNights >= 2 ? 30 : 12;
  } else {
    plant.dryNights = 0;
  }
  if (zone > hi + 0.15) {
    plant.wetNights += 1;
    if (plant.wetNights >= 3) { plant.health -= 10; plant.lastHarm = 'waterlogged'; }
  } else {
    plant.wetNights = 0;
  }
  if (plant.dryNights > 0) plant.lastHarm = 'drought';
  if (plant.health <= 0 && !plant.dead) {
    const cause = plant.lastHarm ?? 'drought';
    plant.dead = { cause, day, zone, depth: null };
    losses.push(plant.dead);
  }
  return losses;
}

/** Ripe crops left on the plant spoil: after 3 days a day's picking loses a unit. */
export function ripenessOvernight(plant) {
  if (plant.growth >= 1) plant.readyDays += 1;
  return plant.readyDays >= 3;
}
