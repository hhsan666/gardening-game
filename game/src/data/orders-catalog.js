// Sixteen orders from the people of Underloam, four a season. Each wants `qty` of a crop by a day of
// its season; filling it pays coins and sometimes an item. Orders are filled from the harvest basket
// at the end of a day, the moment the basket holds enough. Slow crops' orders must be sown a season
// ahead: the season's reckoning lists the next season's orders so there is time to plan.
export const ORDERS = [
  { season: 0, by: 6, who: 'ferris', crop: 'radish', qty: 6, coins: 40, text: 'radishes for the Thaw Fair stall' },
  { season: 0, by: 9, who: 'imelda', crop: 'spinach', qty: 4, coins: 45, text: 'spinach for green soup' },
  { season: 0, by: 10, who: 'pim', crop: 'lettuce', qty: 3, coins: 50, text: 'lettuces for the school lunch' },
  { season: 0, by: 12, who: 'hesper', crop: 'peas', qty: 8, coins: 55, item: ['mulch', 3], text: 'peas, shelled, for the allotment supper' },
  { season: 1, by: 10, who: 'imelda', crop: 'basil', qty: 4, coins: 50, text: 'basil for pesto day' },
  { season: 1, by: 10, who: 'pim', crop: 'courgette', qty: 4, coins: 55, item: ['fleece', 2], text: 'courgettes for the fritter stall' },
  { season: 1, by: 12, who: 'ferris', crop: 'tomato', qty: 6, coins: 80, text: 'tomatoes for the summer tart' },
  { season: 1, by: 12, who: 'hesper', crop: 'corn', qty: 2, coins: 70, text: 'sweetcorn for the bonfire (sow it in spring)' },
  { season: 2, by: 10, who: 'pim', crop: 'beetroot', qty: 6, coins: 50, text: 'beetroot for the harvest pickles' },
  { season: 2, by: 11, who: 'imelda', crop: 'kale', qty: 4, coins: 60, text: 'kale for the autumn stew' },
  { season: 2, by: 12, who: 'hesper', crop: 'loamberry', qty: 3, coins: 110, item: ['compost', 3], text: 'loamberries, from the deep layer' },
  { season: 2, by: 12, who: 'ferris', crop: 'pumpkin', qty: 1, coins: 120, text: 'one pumpkin for the lantern contest (sow it in summer)' },
  { season: 3, by: 9, who: 'pim', crop: 'turnip', qty: 6, coins: 55, text: 'turnips for the lantern walk' },
  { season: 3, by: 12, who: 'hesper', crop: 'leek', qty: 2, coins: 60, text: 'leeks for the frost supper (sow them in autumn)' },
  { season: 3, by: 12, who: 'imelda', crop: 'parsnip', qty: 6, coins: 85, text: 'frost-sweetened parsnips (sow them in autumn)' },
  { season: 3, by: 12, who: 'ferris', crop: 'garlic', qty: 4, coins: 70, text: 'garlic for the winter loaves (sow it in autumn)' },
];
