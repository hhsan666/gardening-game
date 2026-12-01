// Upgrades offered at each season's end (three to choose from) and at the stall.
// `apply` names the effect garden/upgrades.js applies; `n` is its size.
export const UPGRADES = [
  { id: 'bigcan', name: 'Copper Can', text: '+3 L in the watering can', apply: 'canCapacity', n: 3 },
  { id: 'rose', name: 'Brass Rose', text: 'each pour also wets the plots either side (40%)', apply: 'roseSpread', n: 0.4 },
  { id: 'spike', name: 'Deep Spike', text: 'Shift-pour sends water straight to the subsoil', apply: 'deepSpike', n: 1 },
  { id: 'mulch', name: 'Straw Bale', text: '6 straw mulches (topsoil loses 60% less)', apply: 'mulch', n: 6 },
  { id: 'compost', name: 'Compost Heap', text: '4 barrows of compost (+20 fertility)', apply: 'compost', n: 4 },
  { id: 'fleece', name: 'Frost Fleece', text: '3 fleeces: a fleeced bed shrugs off a frost', apply: 'fleece', n: 3 },
  { id: 'butt', name: 'Second Rain Butt', text: '+40 L rainwater store', apply: 'buttCapacity', n: 40 },
  { id: 'worms', name: 'Worm Bin', text: '+2 worms in every bed: water sinks 10% faster', apply: 'worms', n: 2 },
  { id: 'copper', name: 'Copper Tape', text: 'slugs 70% less likely', apply: 'slugGuard', n: 0.7 },
  { id: 'ladybird', name: 'Ladybird House', text: 'aphids 50% less likely', apply: 'aphidGuard', n: 0.5 },
  { id: 'scarecrow', name: 'Scarecrow "Mr Tatters"', text: 'birds leave new seed alone', apply: 'birdGuard', n: 1 },
  { id: 'hat', name: 'Wide Straw Hat', text: 'every job takes 15% less time', apply: 'speed', n: 0.15 },
];
