// The sun takes water from the topsoil only: deep water is safe from it. How much depends on the
// weather and the season (a sunny spring day dries less than a summer one); straw mulch keeps 60%
// of it, and a tall neighbour's shade keeps 30%.
const SEASON_SUN = [0.7, 1.15, 0.6, 0.3];

/** Millimetres the topsoil will lose today. */
export function evaporationToday(weather, season, { mulch = false, shade = 1 } = {}) {
  return weather.evap * SEASON_SUN[season] * (mulch ? 0.4 : 1) * shade;
}

export function evaporateTopsoil(soil, weather, { shade = 1, season = 0 } = {}) {
  const loss = Math.min(soil.water[0], evaporationToday(weather, season, { mulch: soil.mulch > 0, shade }));
  soil.water[0] -= loss;
  return loss;
}
