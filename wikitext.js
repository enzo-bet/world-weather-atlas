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
  function get(k, q) {
    q = String(q);
    return list(k).then(d => d && d[q] ? { s: d[q], full: (d._f || []).indexOf(q) >= 0 } : null);
  }
  /* el: where to write; k: list name; q: Wikidata id (number); url: the Wikipedia article; title: its title; stillOpen(): false once the window shows another entry */
  function render(el, k, q, url, title, stillOpen) {
    if (!el) return;
    get(k, q).then(o => o || live(title)).then(o => {
      if (stillOpen && !stillOpen()) return;
      if (!o) { el.innerHTML = ""; return; }
      el.innerHTML = `<div class="wtext">${paras(o.s)}</div>` +
        (o.full ? `<details class="wfull"><summary>📖 Read the whole article here</summary><div class="wbody"><p class="muted">Loading the article…</p></div></details>` : "") +
        `<p class="wsrc">From the Wikipedia article <a href="${url}" target="_blank" rel="noopener">${esc(title || "")}</a>${o.live ? "" : " (copy kept on this site)"}, by its many authors, under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. <a href="${url}" target="_blank" rel="noopener">Read it on Wikipedia →</a></p>`;
      const dt = el.querySelector("details.wfull");
      if (dt) dt.addEventListener("toggle", () => { if (!dt.open || dt.dataset.l) return; dt.dataset.l = "1";
        full(q).then(t => { dt.querySelector(".wbody").innerHTML = t ? articleHtml(t) : `<p>The article could not load. <a href="${url}" target="_blank" rel="noopener">Read it on Wikipedia →</a></p>`; }); });
    });
  }
  const css = document.createElement("style");
  css.textContent = ".wtext p{margin:0 0 10px}.wfull{margin:8px 0 10px;border:1px solid rgba(127,127,127,.3);border-radius:12px;padding:8px 12px}.wfull>summary{cursor:pointer;font-weight:700}" +
    ".wbody{max-height:60vh;overflow:auto;padding:4px 6px 4px 0;line-height:1.6}.wbody h3{margin:18px 0 6px;font-size:17px}.wbody h4{margin:14px 0 4px;font-size:15px}.wbody p{margin:0 0 10px}.wcut{font-style:italic;opacity:.8}" +
    ".wsrc{font-size:11.5px;opacity:.75;margin:4px 0 10px}";
  document.head.appendChild(css);
  window.WIKITEXT = { get, render, full, articleHtml };
})();
