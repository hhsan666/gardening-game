// The 27 crops of Underloam. Every number here feeds the simulation directly:
//   days    days from seed to the first harvest        regrow  days between later pickings (0 = one harvest)
//   root    deepest root in cm (0-60): which soil layers the crop can drink from
//   thirst  mm of water a full-grown plant drinks a night
//   wet     the root-zone moisture band it grows best in (fractions of the layer's capacity)
//   seasons the seasons it grows at full speed (0 spring, 1 summer, 2 autumn, 3 winter)
//   tender  killed by a hard frost unless fleeced          feed  heavy | medium | light | fixer (legume)
//   price   coins a unit at the stall, in season           seed  coins a packet          yield units a picking
//   kg      weight of one unit                              tags  what the neighbours react to
export const CROPS = [
  { id: 'radish', name: 'Radish', kind: 'root', shape: 'round', days: 4, regrow: 0, root: 12, thirst: 1.4, wet: [0.45, 0.85], seasons: [0, 2], tender: false, feed: 'light', price: 6, seed: 2, yield: 3, kg: 0.05, colors: ['#d9435a', '#f4d6dc'], tags: ['quick'] },
  { id: 'lettuce', name: 'Lettuce', kind: 'leafy', shape: 'rosette', days: 5, regrow: 3, root: 14, thirst: 2.0, wet: [0.5, 0.9], seasons: [0, 2], tender: false, feed: 'light', price: 9, seed: 3, yield: 1, kg: 0.3, colors: ['#8cc75a', '#c9e89a'], tags: ['leafy'] },
  { id: 'spinach', name: 'Spinach', kind: 'leafy', shape: 'spade', days: 6, regrow: 4, root: 18, thirst: 1.8, wet: [0.45, 0.85], seasons: [0, 2, 3], tender: false, feed: 'medium', price: 8, seed: 3, yield: 2, kg: 0.15, colors: ['#3f8a46', '#6fb064'], tags: ['leafy'] },
  { id: 'carrot', name: 'Carrot', kind: 'root', shape: 'taper', days: 9, regrow: 0, root: 30, thirst: 1.6, wet: [0.35, 0.75], seasons: [0, 1, 2], tender: false, feed: 'light', price: 7, seed: 2, yield: 4, kg: 0.08, colors: ['#ee8a2a', '#7bbf4a'], tags: ['root'] },
  { id: 'beetroot', name: 'Beetroot', kind: 'root', shape: 'globe', days: 8, regrow: 0, root: 25, thirst: 1.8, wet: [0.4, 0.8], seasons: [0, 1, 2], tender: false, feed: 'medium', price: 8, seed: 3, yield: 3, kg: 0.15, colors: ['#8e1f45', '#c2405f'], tags: ['root'] },
  { id: 'turnip', name: 'Turnip', kind: 'root', shape: 'globe', days: 6, regrow: 0, root: 20, thirst: 1.6, wet: [0.4, 0.85], seasons: [2, 3], tender: false, feed: 'light', price: 6, seed: 2, yield: 3, kg: 0.2, colors: ['#efe6dc', '#9b5aa6'], tags: ['root', 'brassica'] },
  { id: 'parsnip', name: 'Parsnip', kind: 'root', shape: 'long', days: 14, regrow: 0, root: 45, thirst: 1.4, wet: [0.3, 0.75], seasons: [2, 3], tender: false, feed: 'light', price: 14, seed: 4, yield: 3, kg: 0.2, colors: ['#f1e3bf', '#87b45c'], tags: ['root', 'deep'] },
  { id: 'potato', name: 'Potato', kind: 'root', shape: 'tubers', days: 12, regrow: 0, root: 35, thirst: 2.4, wet: [0.4, 0.75], seasons: [0, 1], tender: true, feed: 'heavy', price: 6, seed: 4, yield: 6, kg: 0.2, colors: ['#c99a62', '#5f9a48'], tags: ['root', 'nightshade'] },
  { id: 'onion', name: 'Onion', kind: 'bulb', shape: 'onion', days: 10, regrow: 0, root: 15, thirst: 1.2, wet: [0.3, 0.7], seasons: [0, 1], tender: false, feed: 'medium', price: 7, seed: 2, yield: 3, kg: 0.15, colors: ['#d8a24a', '#7aa85a'], tags: ['allium'] },
  { id: 'garlic', name: 'Garlic', kind: 'bulb', shape: 'garlic', days: 14, regrow: 0, root: 20, thirst: 1.0, wet: [0.25, 0.65], seasons: [2, 3], tender: false, feed: 'light', price: 16, seed: 5, yield: 2, kg: 0.06, colors: ['#f2ece0', '#8bb26a'], tags: ['allium'] },
  { id: 'leek', name: 'Leek', kind: 'bulb', shape: 'leek', days: 14, regrow: 0, root: 30, thirst: 1.8, wet: [0.4, 0.85], seasons: [2, 3], tender: false, feed: 'medium', price: 12, seed: 3, yield: 1, kg: 0.4, colors: ['#e9eedd', '#4f8a5a'], tags: ['allium'] },
  { id: 'kale', name: 'Kale', kind: 'leafy', shape: 'frilly', days: 8, regrow: 3, root: 30, thirst: 2.0, wet: [0.4, 0.85], seasons: [2, 3], tender: false, feed: 'heavy', price: 10, seed: 3, yield: 2, kg: 0.15, colors: ['#3e6f52', '#6a9a6e'], tags: ['leafy', 'brassica'] },
  { id: 'cabbage', name: 'Cabbage', kind: 'leafy', shape: 'ball', days: 12, regrow: 0, root: 30, thirst: 2.6, wet: [0.45, 0.85], seasons: [0, 2], tender: false, feed: 'heavy', price: 18, seed: 4, yield: 1, kg: 1.2, colors: ['#7fb06d', '#c6e0a8'], tags: ['leafy', 'brassica'] },
  { id: 'peas', name: 'Peas', kind: 'vine', shape: 'pods', days: 8, regrow: 3, root: 25, thirst: 1.8, wet: [0.4, 0.8], seasons: [0, 2], tender: false, feed: 'fixer', price: 7, seed: 3, yield: 4, kg: 0.05, colors: ['#5faa4e', '#9fd277'], tags: ['legume'] },
  { id: 'beans', name: 'Runner Beans', kind: 'vine', shape: 'pole', days: 9, regrow: 2, root: 35, thirst: 2.6, wet: [0.45, 0.85], seasons: [1], tender: true, feed: 'fixer', price: 6, seed: 3, yield: 5, kg: 0.05, colors: ['#4c8f3f', '#e0483a'], tags: ['legume', 'tall'] },
  { id: 'tomato', name: 'Tomato', kind: 'fruit', shape: 'truss', days: 10, regrow: 2, root: 45, thirst: 3.2, wet: [0.4, 0.75], seasons: [1], tender: true, feed: 'heavy', price: 9, seed: 4, yield: 3, kg: 0.12, colors: ['#e2483a', '#5d9a45'], tags: ['nightshade', 'deep', 'sunlover'] },
  { id: 'pepper', name: 'Pepper', kind: 'fruit', shape: 'pepper', days: 11, regrow: 3, root: 35, thirst: 2.4, wet: [0.4, 0.7], seasons: [1], tender: true, feed: 'heavy', price: 11, seed: 4, yield: 2, kg: 0.1, colors: ['#f29b26', '#4f8c3f'], tags: ['nightshade', 'sunlover'] },
  { id: 'aubergine', name: 'Aubergine', kind: 'fruit', shape: 'aubergine', days: 12, regrow: 3, root: 40, thirst: 2.8, wet: [0.45, 0.75], seasons: [1], tender: true, feed: 'heavy', price: 13, seed: 5, yield: 2, kg: 0.25, colors: ['#4d2a5e', '#5c8f45'], tags: ['nightshade', 'sunlover'] },
  { id: 'cucumber', name: 'Cucumber', kind: 'vine', shape: 'trellis', days: 8, regrow: 2, root: 30, thirst: 3.6, wet: [0.55, 0.9], seasons: [1], tender: true, feed: 'heavy', price: 8, seed: 3, yield: 2, kg: 0.3, colors: ['#3f7d3a', '#a7cf6a'], tags: ['cucurbit', 'sunlover'] },
  { id: 'courgette', name: 'Courgette', kind: 'fruit', shape: 'bush', days: 7, regrow: 2, root: 40, thirst: 3.4, wet: [0.5, 0.85], seasons: [1], tender: true, feed: 'heavy', price: 7, seed: 3, yield: 2, kg: 0.35, colors: ['#2f6b33', '#f2c544'], tags: ['cucurbit', 'sunlover'] },
  { id: 'pumpkin', name: 'Pumpkin', kind: 'vine', shape: 'sprawl', days: 16, regrow: 0, root: 55, thirst: 3.8, wet: [0.45, 0.85], seasons: [1, 2], tender: true, feed: 'heavy', price: 42, seed: 6, yield: 1, kg: 5.0, colors: ['#e9862a', '#4d8a3c'], tags: ['cucurbit', 'deep', 'sunlover'] },
  { id: 'strawberry', name: 'Strawberry', kind: 'herb', shape: 'runner', days: 9, regrow: 3, root: 20, thirst: 2.2, wet: [0.45, 0.8], seasons: [0, 1], tender: false, feed: 'medium', price: 12, seed: 5, yield: 3, kg: 0.02, colors: ['#e23b4b', '#4f9447'], tags: ['leafy'] },
  { id: 'corn', name: 'Sweetcorn', kind: 'tall', shape: 'corn', days: 13, regrow: 0, root: 50, thirst: 3.0, wet: [0.4, 0.8], seasons: [1], tender: true, feed: 'heavy', price: 10, seed: 4, yield: 2, kg: 0.3, colors: ['#f2d25a', '#5e9a3e'], tags: ['tall', 'deep'] },
  { id: 'sunflower', name: 'Sunflower', kind: 'tall', shape: 'sunflower', days: 12, regrow: 0, root: 60, thirst: 2.6, wet: [0.3, 0.75], seasons: [1, 2], tender: true, feed: 'medium', price: 15, seed: 3, yield: 1, kg: 0.5, colors: ['#f4b42a', '#6a3d1e'], tags: ['tall', 'deep'] },
  { id: 'basil', name: 'Basil', kind: 'herb', shape: 'basil', days: 6, regrow: 3, root: 15, thirst: 1.8, wet: [0.4, 0.8], seasons: [1], tender: true, feed: 'light', price: 9, seed: 3, yield: 2, kg: 0.03, colors: ['#4e9e3e', '#8fd06a'], tags: ['aromatic'] },
  { id: 'marigold', name: 'Marigold', kind: 'flower', shape: 'marigold', days: 6, regrow: 4, root: 18, thirst: 1.4, wet: [0.3, 0.8], seasons: [0, 1, 2], tender: true, feed: 'light', price: 4, seed: 2, yield: 2, kg: 0.02, colors: ['#f08a1c', '#5c8f3e'], tags: ['deterrent'] },
  { id: 'loamberry', name: 'Loamberry', kind: 'root', shape: 'loamberry', days: 11, regrow: 3, root: 58, thirst: 2.0, wet: [0.5, 0.7], seasons: [2, 3], tender: false, feed: 'medium', price: 30, seed: 8, yield: 3, kg: 0.04, colors: ['#5b4fd1', '#3f7a5a'], tags: ['deep', 'underloam'] },
];

/** Look a crop up by id; throws on an unknown id so a typo never fails silently. */
export function cropById(id) {
  const crop = CROPS_BY_ID.get(id);
  if (!crop) throw new Error(`unknown crop ${id}`);
  return crop;
}

const CROPS_BY_ID = new Map(CROPS.map((c) => [c.id, c]));

/** Crops a fresh garden starts with seeds for, and how many packets of each. */
export const STARTING_SEEDS = { radish: 4, lettuce: 3, carrot: 3, peas: 2, marigold: 2, spinach: 2 };
