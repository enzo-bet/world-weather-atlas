/* Wikipedia text stored on this site, so entries can be read here without leaving.
   wiki/<list>.json holds the opening section of each entry's English Wikipedia article ("_f" lists entries that also have the whole article);
   wiki/full/<Wikidata id>.txt holds the whole article as plain text with "== Heading ==" lines.
   Text from Wikipedia, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/); every entry credits and links its article.
   If nothing is stored for an entry, the short summary is fetched live from Wikipedia instead. */
(function () {
  "use strict";
  const kinds = {}, fulls = {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const list = k => kinds[k] || (kinds[k] = fetch("wiki/" + k + ".json").then(r => r.ok ? r.json() : null).catch(() => null));
  const full = q => fulls[q] || (fulls[q] = fetch("wiki/full/" + q + ".txt").then(r => r.ok ? r.text() : "").catch(() => ""));
  const live = t => t ? fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(t.replace(/ /g, "_")), { headers: { Accept: "application/json" } })
    .then(r => r.ok ? r.json() : null).then(s => s && s.extract ? { s: s.extract, live: 1 } : null).catch(() => null) : Promise.resolve(null);
  const paras = t => t.split(/\n+/).map(p => p.trim()).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join("");
  // the whole article minus its opening section (already shown above it)
  function articleHtml(t) {
    const lines = t.split("\n"), start = lines.findIndex(l => /^==+[^=].*==+\s*$/.test(l));
    if (start < 0) return paras(t);
    let html = "", buf = [];
    const flush = () => { if (buf.length) { html += paras(buf.join("\n")); buf = []; } };
    lines.slice(start).forEach(l => { const m = l.match(/^(=+)\s*(.*?)\s*=+\s*$/); if (m) { flush(); html += m[1].length <= 2 ? `<h3>${esc(m[2])}</h3>` : `<h4>${esc(m[2])}</h4>`; } else buf.push(l); });
    flush(); return html.replace(/<p>\[…\]<\/p>$/, `<p class="wcut">The article continues on Wikipedia.</p>`);
  }
  /* Related entries on the other atlases (rel/<list>.json: {"<qid>": [[atlas, list, qid, name, how], ...]}; how: 0 the same thing, 1 named in this entry's article, 2 its article names this entry) */
  const ATLAS = { money: ["https://www.worldmoneyatlas.com/", "💰", "Money"], cars: ["https://world-car-atlas.vercel.app/", "🚗", "Car"], media: ["https://world-media-atlas.vercel.app/", "🎬", "Media"],
    know: ["https://world-knowledge-atlas.vercel.app/", "🧠", "Knowledge"], arch: ["https://world-architecture-atlas-zeta.vercel.app/", "🏛️", "Architecture"], geo: ["https://world-geology-atlas.vercel.app/", "💎", "Geology"],
    animal: ["https://world-animal-atlas.vercel.app/", "🦁", "Animal"], plant: ["https://world-plant-atlas.vercel.app/", "🌿", "Plant"], myth: ["https://world-myth-atlas.vercel.app/", "🌙", "Myth"],
    card: ["https://world-card-atlas.vercel.app/", "🂡", "Card"], storage: ["https://world-storage-atlas.vercel.app/", "💾", "Storage"], history: ["https://world-history-atlas-seven.vercel.app/", "⚔️", "History"],
    health: ["https://world-health-atlas.vercel.app/", "🩺", "Health"], food: ["https://world-food-atlas.vercel.app/", "🍲", "Food"], sports: ["https://world-sports-atlas.vercel.app/", "🏆", "Sports"],
    tech: ["https://world-tech-atlas.vercel.app/", "💻", "Tech"], fashion: ["https://world-fashion-atlas.vercel.app/", "👗", "Fashion"], politics: ["https://world-politics-atlas.vercel.app/", "🗳️", "Politics"],
    games: ["https://world-games-atlas.vercel.app/", "🎮", "Games"], weather: ["https://world-weather-atlas.vercel.app/", "🌦️", "Weather"], music: ["https://world-music-atlas-psi.vercel.app/", "🎵", "Music"],
    brands: ["https://world-brands-atlas.vercel.app/", "™️", "Brands"], trades: ["https://world-trades-atlas.vercel.app/", "🔨", "Trades"], pokemon: ["https://world-pokemon-card-atlas.vercel.app/", "🎴", "Pokémon cards"] };
  const XPAGE = { money: "finance.html", cars: "motorsport.html" };
  const rels = {};
  const relList = k => rels[k] || (rels[k] = fetch("rel/" + k + ".json").then(r => r.ok ? r.json() : null).catch(() => null));
  const entryUrl = (a, k, q) => { const A = ATLAS[a]; if (!A) return "";
    return k.indexOf("x-") === 0 ? A[0] + (XPAGE[a] || "index.html") + "?list=" + k.slice(2) + "#open=" + k + ":" + q : A[0] + "index.html#open=" + k + ":" + q; };
  function related(el, k, q, stillOpen) {
    relList(k).then(d => {
      const L = d && d[String(q)]; if (!L || !L.length || (stillOpen && !stillOpen()) || el.querySelector(".wrel")) return;
      const by = {}; L.forEach(r => (by[r[0]] = by[r[0]] || []).push(r));
      const how = ["the same entry", "named in this article", "its article names this"];
      el.insertAdjacentHTML("beforeend", `<div class="wrel"><p class="wrel-h">🔗 On the other World Atlases</p>` + Object.keys(by).map(a => `<div class="wrel-row"><span>${ATLAS[a] ? ATLAS[a][1] + " " + ATLAS[a][2] : esc(a)}</span><div>` +
        by[a].map(r => `<a class="wrel-a${r[4] === 0 ? " same" : ""}" href="${entryUrl(r[0], r[1], r[2])}" title="${esc(r[3])} on the World ${ATLAS[a] ? ATLAS[a][2] : ""} Atlas (${how[r[4]] || ""})">${esc(r[3])}</a>`).join("") + `</div></div>`).join("") + `</div>`);
    });
  }
  // open the entry named in the address (#open=<list>:<qid>), as linked from another atlas
  window.addEventListener("load", () => { const m = location.hash.match(/^#open=([\w-]+):(\d+)$/); if (m && m[1].indexOf("x-") !== 0 && window.MA && MA.open) MA.open(m[1], m[2]); });
  function get(k, q) {
    q = String(q);
    return list(k).then(d => d && d[q] ? { s: d[q], full: (d._f || []).indexOf(q) >= 0 } : null);
  }
  /* el: where to write; k: list name; q: Wikidata id (number); url: the Wikipedia article; title: its title; stillOpen(): false once the window shows another entry */
  // the Wikipedia-style fact box (infobox.js, loaded on first use)
  let ibp = null;
  const withInfobox = f => { if (window.INFOBOX) return f(); if (!ibp) ibp = new Promise(ok => { const s = document.createElement("script"); s.src = "infobox.js"; s.onload = ok; s.onerror = ok; document.head.appendChild(s); }); ibp.then(() => { if (window.INFOBOX) f(); }); };
  // keep the window's × in view while the window scrolls (it used to scroll away with long articles)
  function pinClose(el) {
    const p = el.closest(".dpanel, .xp-panel"); const b = p && p.querySelector(":scope > .dclose, :scope > .xp-close"); if (!b) return;
    const place = () => { if (!b.isConnected) return window.removeEventListener("resize", place); const r = p.getBoundingClientRect();
      Object.assign(b.style, { position: "fixed", top: Math.max(10, r.top + 10) + "px", left: (Math.min(r.right, innerWidth) - 50) + "px", right: "auto", zIndex: 1000 }); };
    place(); if (!b.dataset.pin) { b.dataset.pin = 1; window.addEventListener("resize", place); }
  }
  function render(el, k, q, url, title, stillOpen) {
    if (!el) return;
    pinClose(el);
    withInfobox(() => INFOBOX.render(el, q, stillOpen));
    related(el, k, q, stillOpen);
    get(k, q).then(o => o || live(title)).then(o => {
      if (stillOpen && !stillOpen()) return;
      if (!o) { el.innerHTML = ""; related(el, k, q, stillOpen); return; }
      el.innerHTML = `<div class="wtext">${paras(o.s)}</div>` +
        (o.full ? `<details class="wfull"><summary>📖 Read the whole article here</summary><div class="wbody"><p class="muted">Loading the article…</p></div></details>` : "") +
        `<p class="wsrc">From the Wikipedia article <a href="${url}" target="_blank" rel="noopener">${esc(title || "")}</a>${o.live ? "" : " (copy kept on this site)"}, by its many authors, under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. <a href="${url}" target="_blank" rel="noopener">Read it on Wikipedia →</a></p>`;
      related(el, k, q, stillOpen);
      const dt = el.querySelector("details.wfull");
      if (dt) dt.addEventListener("toggle", () => { if (!dt.open || dt.dataset.l) return; dt.dataset.l = "1";
        full(q).then(t => { dt.querySelector(".wbody").innerHTML = t ? articleHtml(t) : `<p>The article could not load. <a href="${url}" target="_blank" rel="noopener">Read it on Wikipedia →</a></p>`; }); });
    });
  }
  const css = document.createElement("style");
  css.textContent = ".wtext p{margin:0 0 10px}.wfull{margin:8px 0 10px;border:1px solid rgba(127,127,127,.3);border-radius:12px;padding:8px 12px}.wfull>summary{cursor:pointer;font-weight:700}" +
    ".wbody{max-height:60vh;overflow:auto;padding:4px 6px 4px 0;line-height:1.6}.wbody h3{margin:18px 0 6px;font-size:17px}.wbody h4{margin:14px 0 4px;font-size:15px}.wbody p{margin:0 0 10px}.wcut{font-style:italic;opacity:.8}" +
    ".wsrc{font-size:11.5px;opacity:.75;margin:4px 0 10px}" +
    ".wrel{margin:6px 0 12px;padding:10px 12px;border:1px solid rgba(127,127,127,.3);border-radius:12px}.wrel-h{margin:0 0 6px;font-weight:700}.wrel-row{display:flex;gap:8px;align-items:baseline;margin:4px 0}.wrel-row>span{flex:0 0 108px;font-size:12.5px;opacity:.8}.wrel-row>div{display:flex;flex-wrap:wrap;gap:5px}" +
    ".wrel-a{font-size:12.5px;padding:2px 9px;border-radius:99px;border:1px solid rgba(127,127,127,.35);text-decoration:none}.wrel-a:hover{border-color:currentColor}.wrel-a.same{font-weight:700}";
  document.head.appendChild(css);
  window.WIKITEXT = { get, render, full, articleHtml, related, entryUrl };
})();
