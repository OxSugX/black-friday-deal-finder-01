// Cross-store comparison: the same product sold at several stores, so a
// shopper can see at a glance which store is cheapest. Deals share a `group`
// when they are the same product; the cheapest row wins.

import { percentOff } from "./filters.js";

export function sameProduct(deals, deal) {
  if (!deal.group) return [];
  return deals
    .filter((d) => d.group === deal.group)
    .sort((a, b) => a.price - b.price);
}

export function cheapestOf(deals, deal) {
  const rows = sameProduct(deals, deal);
  return rows.length ? rows[0] : deal;
}

export function isCheapest(deals, deal) {
  return cheapestOf(deals, deal).id === deal.id;
}

// How much more the priciest store charges than the cheapest, for the
// detail page's "worth switching stores?" line.
export function spread(deals, deal) {
  const rows = sameProduct(deals, deal);
  if (rows.length < 2) return null;
  const lo = rows[0].price;
  const hi = rows[rows.length - 1].price;
  return { lo, hi, diff: Math.round((hi - lo) * 100) / 100, rows: rows.length };
}

export { percentOff };
