// The soil remembers what grew in it last. Hungry crops after peas or beans find the nitrogen they
// left (+12%); the same family twice running finds tired, sick soil (-15%). So the order you sow in
// matters from one season to the next.
import { cropById } from '../data/crops-catalog.js';

const FAMILIES = ['legume', 'brassica', 'nightshade', 'cucurbit', 'allium'];

export function cropFamily(crop) {
  return FAMILIES.find((f) => crop.tags.includes(f)) ?? crop.kind;
}

/** Called when a crop leaves a plot (picked for good, or cleared). */
export function rememberCrop(soil, cropId) {
  soil.lastCrop = cropId;
}

/** Growth multiplier and its explanation for sowing `crop` where the soil remembers its last crop. */
export function rotationEffect(soil, crop) {
  if (!soil.lastCrop) return { factor: 1, note: null };
  const last = cropById(soil.lastCrop);
  if (cropFamily(last) === cropFamily(crop) && last.id !== 'marigold') {
    return { factor: 0.85, note: { text: `After ${last.name.toLowerCase()}: same family, tired soil -15%`, good: false } };
  }
  if (last.tags.includes('legume') && crop.feed === 'heavy') {
    return { factor: 1.12, note: { text: `After ${last.name.toLowerCase()}: their nitrogen, growth +12%`, good: true } };
  }
  return { factor: 1, note: null };
}
