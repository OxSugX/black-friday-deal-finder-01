// The deal finder: a board of checked Black Friday deals and a page for each,
// on hash routes. The deals live in data.js, so the site needs no network to
// show them; each deal links out to its store.
//
//   #/            the board, with search, filters and sorting
//   #/deal/<id>   one deal, with its verdict and its cross-store comparison
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { boardStats, categories, filterDeals, stores } from "./filters.js";
import { board, dealPage, missing } from "./views.js";

const app = document.getElementById("app");

function currentOpts() {
  return {
    query: document.getElementById("q")?.value || "",
    category: document.getElementById("category")?.value || "",
    store: document.getElementById("store")?.value || "",
    minOff: document.getElementById("minOff")?.value || "0",
    verdict: document.getElementById("verdict")?.value || "",
    sort: document.getElementById("sort")?.value || "best",
    allCategories: categories(deals),
    allStores: stores(deals),
  };
}

function renderBoard() {
  const opts = currentOpts();
  const shown = filterDeals(deals, opts);
  app.innerHTML = board(deals, shown, opts, boardStats(deals));
  // Re-attach the controls after every render; typing never reloads the page.
  // A search keystroke re-renders the board, then puts the cursor back where
  // it was, so typing feels instant and the list stays live.
  for (const id of ["q", "category", "store", "minOff", "verdict", "sort"]) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.addEventListener("input", () => {
      const caret = id === "q" ? el.selectionStart : null;
      renderBoard();
      const again = document.getElementById(id);
      if (!again) return;
      again.focus();
      if (caret !== null && again.setSelectionRange) {
        again.setSelectionRange(caret, caret);
      }
    });
  }
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | PriceCheck Friday`;
    app.innerHTML = found ? dealPage(deals, found) : missing();
  } else {
    document.title = "PriceCheck Friday — Black Friday deals, checked";
    renderBoard();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
