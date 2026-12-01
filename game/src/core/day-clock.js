// The working day runs 06:00 to 20:00 and moves only when Ottilie works or walks, so the
// player is never rushed but every job spends part of the day. Minutes since 06:00.
export const DAY_START = 6 * 60;
export const DAY_LENGTH = 14 * 60;

/** Minutes each job takes before upgrades. */
export const JOB_MINUTES = { pour: 6, plant: 12, harvest: 10, refill: 14, compost: 15, mulch: 10, fleece: 8, pest: 10, dig: 15, walkPerPlot: 2 };

export function formatClock(minutes) {
  const t = DAY_START + Math.min(DAY_LENGTH, Math.max(0, Math.round(minutes)));
  const h = Math.floor(t / 60);
  const m = t % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** How far through the working day we are, 0 at dawn to 1 at dusk. */
export function dayFraction(minutes) {
  return Math.min(1, Math.max(0, minutes / DAY_LENGTH));
}
