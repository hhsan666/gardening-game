// Earthworms live in the cross-section. They multiply in damp, fed soil and leave in drought or
// frost; each worm makes water sink 5% faster and adds a little fertility (soil/fertility.js).
import { moistureOf } from './soil-layers.js';

export function wormsOvernight(soil, rng, frost) {
  const damp = moistureOf(soil, 1) > 0.45;
  if (frost && soil.worms > 0 && rng.chance(0.4)) soil.worms -= 1;
  else if (damp && soil.fert > 45 && soil.worms < 6 && rng.chance(0.18)) soil.worms += 1;
  else if (!damp && soil.worms > 0 && rng.chance(0.25)) soil.worms -= 1;
  return soil.worms;
}
