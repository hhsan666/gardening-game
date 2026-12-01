// Rain soaks the topsoil from above. In a storm the topsoil overflows: some of the surplus pours
// down cracks into the subsoil, the rest runs off the bed and is lost.
import { LAYERS } from './soil-layers.js';

export function rainOnSoil(soil, mm) {
  const room = LAYERS[0].cap - soil.water[0];
  const intoTop = Math.min(room, mm);
  soil.water[0] += intoTop;
  const surplus = mm - intoTop;
  const intoSub = Math.min(LAYERS[1].cap - soil.water[1], surplus * 0.5);
  soil.water[1] += intoSub;
  return { intoTop, intoSub, runoff: surplus - intoSub };
}

/** Rain caught by the rain butt from the shed roof, in litres. */
export function rainIntoButt(mm) {
  return mm * 2.2;
}
