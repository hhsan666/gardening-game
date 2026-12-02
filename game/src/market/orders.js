// Orders from the village. At the end of each day any open order the basket can fill is filled
// (the crop leaves the basket, coins and items arrive); an order past its day is missed.
import { ORDERS } from '../data/orders-catalog.js';
import { PEOPLE } from '../data/characters.js';
import { cropById } from '../data/crops-catalog.js';
import { addTo, takeFrom } from '../player/inventory.js';

// The same sixteen orders come round again each year, so an order's key carries the year.
const orderKey = (state, o) => `${state.year}:${o.season}:${o.crop}:${o.by}`;

/** How many of this season's orders were filled this year. */
export function ordersFilledThisSeason(state) {
  return state.orders.filled.filter((k) => k.startsWith(`${state.year}:${state.season}:`)).length;
}

export function openOrders(state) {
  const done = new Set([...state.orders.filled, ...state.orders.missed]);
  return ORDERS.filter((o) => o.season === state.season && !done.has(orderKey(state, o)));
}

/** Fill what the basket can and mark the overdue as missed. Returns the day's order news. */
export function settleOrders(state) {
  const news = [];
  for (const o of openOrders(state)) {
    const have = state.basket[o.crop] ?? 0;
    if (have >= o.qty) {
      takeFrom(state.basket, o.crop, o.qty);
      state.coins += o.coins;
      state.stats.coins += o.coins;
      if (o.item) addTo(state.items, o.item[0], o.item[1]);
      state.orders.filled.push(orderKey(state, o));
      news.push({ kind: 'order', good: true, text: `${PEOPLE[o.who].name} took ${o.qty} ${cropById(o.crop).name}: +${o.coins} coins${o.item ? ` and ${o.item[1]} ${o.item[0]}` : ''}` });
    } else if (state.day >= o.by) {
      state.orders.missed.push(orderKey(state, o));
      news.push({ kind: 'order', good: false, text: `Missed: ${PEOPLE[o.who].name} wanted ${o.qty} ${cropById(o.crop).name} by day ${o.by}` });
    }
  }
  return news;
}

/** The order to show in the top bar: the soonest open one, with progress. */
export function nextOrder(state) {
  const open = openOrders(state).sort((a, b) => a.by - b.by);
  if (open.length === 0) return null;
  const o = open[0];
  return { ...o, have: Math.min(o.qty, state.basket[o.crop] ?? 0), person: PEOPLE[o.who] };
}
