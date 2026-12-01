// Neighbours are the plots either side in the same bed; the paths between beds keep beds apart.
export function neighbourPlots(plots, index) {
  const me = plots[index];
  return [plots[index - 1], plots[index + 1]].filter((p) => p && p.bed === me.bed);
}
