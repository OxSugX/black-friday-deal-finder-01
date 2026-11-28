// Filtering, sorting and the "is it really a deal" maths. Pure functions over
// the deal list in data.js — no network, no DOM, so the board and the detail
// pages always agree about what a deal is worth.

export function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function saved(d) {
  return Math.round((d.was - d.price) * 100) / 100;
}

export function usd(n) {
  return `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

const VERDICT_RANK = { "new-low": 0, strong: 1, routine: 2 };

export function categories(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function stores(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

// One pass: search text, category, store and a minimum discount, then sort.
export function filterDeals(deals, opts) {
  const q = (opts.query || "").trim().toLowerCase();
  const minOff = Number(opts.minOff || 0);
  let out = deals.filter((d) => {
    if (opts.category && d.category !== opts.category) return false;
    if (opts.store && d.store !== opts.store) return false;
    if (percentOff(d) < minOff) return false;
    if (opts.verdict && d.verdict !== opts.verdict) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = opts.sort || "best";
  const cmp = {
    best: (a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || percentOff(b) - percentOff(a),
    discount: (a, b) => percentOff(b) - percentOff(a) || a.price - b.price,
    priceLow: (a, b) => a.price - b.price,
    priceHigh: (a, b) => b.price - a.price,
    saved: (a, b) => saved(b) - saved(a),
    name: (a, b) => a.title.localeCompare(b.title),
  }[by] || ((a, b) => 0);
  return [...out].sort(cmp);
}

// Board summary numbers for the header stats.
export function boardStats(deals) {
  const offs = deals.map(percentOff);
  return {
    count: deals.length,
    stores: stores(deals).length,
    categories: categories(deals).length,
    avgOff: Math.round(offs.reduce((a, b) => a + b, 0) / offs.length),
    newLows: deals.filter((d) => d.verdict === "new-low").length,
    biggestSave: Math.max(...deals.map(saved)),
  };
}
