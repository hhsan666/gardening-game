// Five stages every crop passes through, by growth (0 = just sown, 1 = ready to pick).
export const STAGES = ['seed', 'sprout', 'leaf', 'flower', 'ripe'];
export const STAGE_LABELS = ['Seed', 'Sprout', 'Leaf', 'Flower', 'Ripe'];
const THRESHOLDS = [0, 0.12, 0.38, 0.7, 1];

export function stageIndex(growth) {
  let s = 0;
  for (let i = 0; i < THRESHOLDS.length; i += 1) if (growth >= THRESHOLDS[i]) s = i;
  return s;
}

/** Days left to the next stage at a growth rate per day; Infinity when not growing. */
export function daysToNextStage(growth, ratePerDay) {
  const s = stageIndex(growth);
  if (s >= 4) return 0;
  if (ratePerDay <= 0) return Infinity;
  return Math.ceil((THRESHOLDS[s + 1] - growth) / ratePerDay);
}
