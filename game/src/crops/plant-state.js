// A planted crop's own state, kept on its plot.
export function newPlant(cropId, day) {
  return {
    id: cropId,
    growth: 0,
    health: 100,
    sownDay: day,
    picks: 0,
    readyDays: 0,
    dead: null,
    aphids: false,
    slug: false,
    bird: false,
    lodged: false,
    dryNights: 0,
    wetNights: 0,
    lastRate: 0,
    lastZone: 0,
    history: [],
  };
}
