// The watering can Ottilie carries. It holds a few litres; she refills it at the rain butt (free,
// while it has rain in it) or at the stand-pipe (a coin for every two litres).
export function canFraction(state) {
  return state.can.water / state.can.capacity;
}

/** Fill the can. Returns where the water came from and what it cost. */
export function refillCan(state) {
  const want = state.can.capacity - state.can.water;
  if (want <= 0) return { from: 'full', litres: 0, cost: 0 };
  const fromButt = Math.min(want, Math.floor(state.butt.water));
  state.butt.water -= fromButt;
  state.can.water += fromButt;
  const rest = want - fromButt;
  const cost = Math.ceil(rest / 2);
  if (rest > 0 && state.coins >= cost) {
    state.coins -= cost;
    state.can.water += rest;
    return { from: fromButt > 0 ? 'butt+tap' : 'tap', litres: want, cost };
  }
  return { from: 'butt', litres: fromButt, cost: 0 };
}
