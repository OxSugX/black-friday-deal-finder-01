// HTML for the board and for one deal, built from the deal data. Every value
// is escaped before it goes into the page, so a store name or a source line
// can never break the markup.

import { VERDICTS } from "./data.js";
import { percentOff, saved, usd } from "./filters.js";
import { isCheapest, sameProduct, spread } from "./compare.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const day = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }) + " UTC";

function verdictBadge(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="verdict verdict-${escape(d.verdict)}">${escape(v.label)}</span>`;
}

function dealCard(d, deals) {
  const cheap = sameProduct(deals, d).length > 1 && isCheapest(deals, d);
  return `<li class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span>${verdictBadge(d)}</div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="cat">${escape(d.category)}${cheap ? ' · <span class="cheapest">cheapest of ' + sameProduct(deals, d).length + ' stores</span>' : ""}</p>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="meta">Checked ${day(d.checked)}</p>
  <p class="actions"><a class="btn" href="#/deal/${encodeURIComponent(d.id)}">Why this price?</a> <a class="btn btn-store" href="${escape(d.url)}" rel="noopener" target="_blank">Buy at ${escape(d.store)} ↗</a></p>
</li>`;
}

export function board(deals, shown, opts, stats) {
  const cards = shown.map((d) => dealCard(d, deals)).join("");
  return `<section class="hero">
  <h1>Black Friday, checked.</h1>
  <p class="lede">Every price on this board was read from a named source on 28 Nov 2026 — and every deal carries an honest verdict: a true new low, a strong price, or a routine sale not worth chasing.</p>
  <ul class="stats">
    <li><strong>${stats.count}</strong> deals checked</li>
    <li><strong>${stats.stores}</strong> stores</li>
    <li><strong>${stats.categories}</strong> categories</li>
    <li><strong>${stats.avgOff}%</strong> average cut</li>
    <li><strong>${stats.newLows}</strong> true new lows</li>
  </ul>
</section>
<form class="controls" id="controls">
  <label class="search">Search <input type="search" id="q" value="${escape(opts.query || "")}" placeholder="Try “airpods”, “TV”, “lego”…"></label>
  <label>Category
    <select id="category">
      <option value="">All categories</option>
      ${opts.allCategories.map((c) => `<option${c === opts.category ? " selected" : ""}>${escape(c)}</option>`).join("")}
    </select>
  </label>
  <label>Store
    <select id="store">
      <option value="">All stores</option>
      ${opts.allStores.map((s) => `<option${s === opts.store ? " selected" : ""}>${escape(s)}</option>`).join("")}
    </select>
  </label>
  <label>Min. discount
    <select id="minOff">
      <option value="0">Any discount</option>
      ${[20, 30, 40, 50, 60].map((n) => `<option value="${n}"${Number(opts.minOff) === n ? " selected" : ""}>${n}% off or more</option>`).join("")}
    </select>
  </label>
  <label>Verdict
    <select id="verdict">
      <option value="">Any verdict</option>
      <option value="new-low"${opts.verdict === "new-low" ? " selected" : ""}>New lows only</option>
      <option value="strong"${opts.verdict === "strong" ? " selected" : ""}>Strong prices</option>
      <option value="routine"${opts.verdict === "routine" ? " selected" : ""}>Routine sales</option>
    </select>
  </label>
  <label>Sort by
    <select id="sort">
      <option value="best"${opts.sort === "best" ? " selected" : ""}>Best verdict first</option>
      <option value="discount"${opts.sort === "discount" ? " selected" : ""}>Biggest % off</option>
      <option value="saved"${opts.sort === "saved" ? " selected" : ""}>Most dollars saved</option>
      <option value="priceLow"${opts.sort === "priceLow" ? " selected" : ""}>Lowest price</option>
      <option value="priceHigh"${opts.sort === "priceHigh" ? " selected" : ""}>Highest price</option>
      <option value="name"${opts.sort === "name" ? " selected" : ""}>Name A–Z</option>
    </select>
  </label>
</form>
<p class="count" id="count">${shown.length} of ${deals.length} deals — sorted ${escape({ best: "best verdict first", discount: "by biggest % off", saved: "by most dollars saved", priceLow: "by lowest price", priceHigh: "by highest price", name: "A–Z" }[opts.sort || "best"])}.</p>
<ul class="grid" id="grid">${cards || '<li class="empty">No deal matches those filters. Loosen one and try again.</li>'}</ul>
<p class="method">How a verdict is earned: <strong>NEW LOW</strong> — the lowest price the source has ever recorded for it. <strong>STRONG</strong> — a deep cut on a price worth paying. <strong>ROUTINE</strong> — a small cut; buy the product, not the discount. Prices move fast — always confirm at the store before you pay.</p>`;
}

export function dealPage(deals, d) {
  const v = VERDICTS[d.verdict];
  const rows = sameProduct(deals, d);
  const sp = spread(deals, d);
  const compare =
    rows.length > 1
      ? `<h2>Same product, other stores</h2>
<table class="compare">
  <thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th></th></tr></thead>
  <tbody>${rows.map((r) => `<tr${r.id === d.id ? ' class="here"' : ""}><td>${escape(r.store)}</td><td><strong>${usd(r.price)}</strong></td><td><s>${usd(r.was)}</s></td><td>${percentOff(r)}% off</td><td>${r.id === d.id ? "← you are here" : `<a href="#/deal/${encodeURIComponent(r.id)}">View</a>`}</td></tr>`).join("")}</tbody>
</table>
<p class="spread">The gap between the cheapest and priciest store is ${usd(sp.diff)} across ${sp.rows} stores${sp.diff === 0 ? " — this product costs the same everywhere, so pick the store you trust." : "."}</p>`
      : `<h2>Same product, other stores</h2><p class="spread">Only one store on this board carries this product at a checked price. If another store lists it cheaper, tell the board — prices change hourly.</p>`;
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span>${verdictBadge(d)}</div>
  <h1>${escape(d.title)}</h1>
  <p class="verdict-line"><strong>${escape(v.label)}:</strong> ${escape(v.blurb)}</p>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))} — ${percentOff(d)}% off the usual price of ${usd(d.was)}.</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <h2>Why this verdict?</h2>
  <p>${escape(d.evidence)}</p>
  ${d.note ? `<p class="note"><strong>Before you buy:</strong> ${escape(d.note)}</p>` : ""}
  <p class="actions"><a class="btn btn-store" href="${escape(d.url)}" rel="noopener" target="_blank">Buy it at ${escape(d.store)} ↗</a></p>
  ${compare}
</article>`;
}

export function missing() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
