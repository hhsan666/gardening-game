// Where everything stands in the 1024x640 view. Three beds of four plots sit in one long row;
// the cross-section of their soil runs underneath, 60 cm deep, drawn to scale.
export const GROUND_Y = 372;
export const PX_PER_CM = 2.85;
export const SOIL_BOTTOM_Y = GROUND_Y + Math.round(60 * PX_PER_CM);
export const PLOT_W = 64;
export const BEDS = 3;
export const PLOTS_PER_BED = 4;
export const PATH_W = 44;
export const LEFT_MARGIN = 84;

export const WATER_BUTT_X = 40;
export const STALL_X = 984;

/** Centre x of plot i (0..11). */
export function plotCenterX(i) {
  const bed = Math.floor(i / PLOTS_PER_BED);
  const inBed = i % PLOTS_PER_BED;
  return LEFT_MARGIN + bed * (PLOTS_PER_BED * PLOT_W + PATH_W) + inBed * PLOT_W + PLOT_W / 2;
}

/** Left edge and right edge of bed b. */
export function bedSpan(b) {
  const left = LEFT_MARGIN + b * (PLOTS_PER_BED * PLOT_W + PATH_W);
  return [left, left + PLOTS_PER_BED * PLOT_W];
}

/** y of a depth in cm below the surface. */
export function depthY(cm) {
  return GROUND_Y + cm * PX_PER_CM;
}

/** Which plot is under a view point, if any (above or below ground). */
export function plotAt(x, y) {
  if (y < GROUND_Y - 200 || y > SOIL_BOTTOM_Y) return -1;
  for (let i = 0; i < BEDS * PLOTS_PER_BED; i += 1) {
    if (Math.abs(x - plotCenterX(i)) <= PLOT_W / 2) return i;
  }
  return -1;
}

/** Where Ottilie stands to work plot i, from the side she is coming from. */
export function workSpot(i, fromX) {
  const cx = plotCenterX(i);
  return fromX <= cx ? { x: cx - 50, facing: 1 } : { x: cx + 50, facing: -1 };
}
