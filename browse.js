/* Browse one kind of knowledge: group by field, person, place or century; search, sort and a card grid */
(function () {
  "use strict";
  const { KINDS, card, esc, yearTxt } = MA, $ = s => document.querySelector(s);
  const P = new URLSearchParams(location.search);
  const kind = EDU_TYPES[P.get("kind")] ? P.get("kind") : "cyclone";
  const T = EDU_TYPES[kind], K = KINDS[kind];
  const LEADS = {
    cloud: "Cloud types, from cumulus to cumulonimbus.", wind: "Winds of the world, from the trade winds to local winds like the mistral and the foehn.", phenom: "Weather and sky phenomena, from rainbows and lightning to auroras and halos.", climate: "Climates and climate zones.", instrument: "Instruments that measure the weather.",
    cyclone: "Famous hurricanes, typhoons and cyclones. Years are when they struck.", tornado: "Famous tornadoes, tornado outbreaks and severe storms.", winter: "Famous blizzards, ice storms and winter storms.",
    flood: "Famous floods.", heat: "Famous heat waves, cold waves and droughts.",
    meteorologist: "Meteorologists. Decades are birth decades.", climatologist: "Climate scientists. Decades are birth decades."
  };
  document.body.dataset.page = kind;
  document.title = T.n + " · World Weather Atlas";
  $("#bhero").style.setProperty("--c", K[2]);
  $("#bkick").textContent = K[1] + " " + K[3]; $("#btitle").textContent = T.n; $("#blead").textContent = LEADS[kind] || "";
  $("#ktabs").innerHTML = Object.entries(KINDS).filter(([k, v]) => v[3] === K[3] && EDU_TYPES[k]).map(([k, v]) => `<a href="browse.html?kind=${k}" class="${k === kind ? "on" : ""}">${v[1]} ${esc(EDU_TYPES[k].n)} <small>${EDU_TYPES[k].count.toLocaleString("en")}</small></a>`).join("");
  $("#bnote").innerHTML = `Every ${esc(T.n.toLowerCase())} entry on <a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a> with Wikipedia articles in at least ${T.min} languages, ordered by how many languages cover it. Click any card for a short explanation, where it is and links to learn more. Pictures are freely licensed files from Wikimedia Commons.`;
  // navigation: breadcrumb, every group (opens its first list), and an A to Z filter
  const firstOf = g => Object.keys(KINDS).find(k => KINDS[k][3] === g && EDU_TYPES[k]);
  $("#crumb").innerHTML = `<a href="index.html">Home</a><span>›</span><a href="index.html#g-${K[3]}">${esc((MA.GNAME || {})[K[3]] || K[3])}</a><span>›</span><b>${esc(T.n)}</b>`;
  $("#gnav").innerHTML = MA.GROUPS.filter(firstOf).map(g => `<a href="browse.html?kind=${firstOf(g)}" class="${g === K[3] ? "on" : ""}">${(MA.GICON || {})[g] || ""} ${esc(g)}</a>`).join("");
  if (!MA.NUM[kind]) $("#sort").querySelector('option[value="f"]').remove(); else $("#sort").querySelector('option[value="f"]').textContent = "Most " + MA.NUM[kind][0].toLowerCase() + " first";
  const BY = [...(T.f || []).map((f, i) => [f, x => x[10 + i]]), ...((T.f || []).includes("Field") ? [] : [["Field", x => x[9]]]), ["Place", x => x[8]], ["Century", x => x[2] ? String(Math.floor(x[2] / 100) * 100) : ""]];
  const byName = n => BY.find(b => b[0] === n);
  const st = { letter: "", q: "", sort: P.get("sort") || "s", pics: false, limit: 60, by: byName(P.get("by")) ? P.get("by") : BY[0][0], filters: [], gq: "" };
  if (P.get("by") && P.get("v") && byName(P.get("by"))) st.filters.push([P.get("by"), P.get("v")]);
  $("#sort").value = st.sort;
  // centuries are stored as floor(year / 100) * 100: -500 is the 5th century BC (500 to 401 BC), 1900 is the 20th century
  const ord = n => (n % 100 >= 11 && n % 100 <= 13) ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
  const cent = v => { v = +v; const n = v < 0 ? -v / 100 : v / 100 + 1; return n + ord(n) + " century" + (v < 0 ? " BC" : ""); };
  const label = (b, v) => b === "Century" ? cent(v) : v;
  $("#bytabs").innerHTML = BY.map(b => `<button type="button" data-by="${esc(b[0])}">${esc(b[0])}</button>`).join("");
  $("#count").textContent = "Loading…";
  const s = document.createElement("script"); s.src = "data-" + kind + ".js"; s.onload = () => { renderGroups(); render(); }; s.onerror = () => { $("#count").textContent = "This list could not load. Check your connection and try again."; }; document.head.appendChild(s);
  const vals = (b, x) => MA.clean(byName(b)[1](x)).split("|").filter(Boolean);
  const matches = x => st.filters.every(([b, v]) => vals(b, x).includes(v));
  function renderGroups() {
    const all = EDU[kind] || [], tally = {};
    all.forEach(x => { if (matches(x)) vals(st.by, x).forEach(v => tally[v] = (tally[v] || 0) + 1); });
    let list = Object.entries(tally);
    list.sort(st.by === "Century" ? (a, b) => b[0] - a[0] : (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const gq = st.gq.toLowerCase(); if (gq) list = list.filter(([v]) => label(st.by, v).toLowerCase().includes(gq));
    document.querySelectorAll("#bytabs button").forEach(b => b.classList.toggle("on", b.dataset.by === st.by));
    $("#glist").innerHTML = list.slice(0, 300).map(([v, n]) => `<button type="button" data-v="${esc(v)}" class="${st.filters.some(f => f[0] === st.by && f[1] === v) ? "on" : ""}"><span>${esc(label(st.by, v))}</span><b>${n.toLocaleString("en")}</b></button>`).join("") || `<p class="muted">Nothing here.</p>`;
  }
  function render() {
    const all = EDU[kind]; if (!all) return;
    const q = st.q.toLowerCase();
    const L0 = x => ((MA.nm ? MA.nm(x) : x[0]).normalize("NFD").replace(/[\u0300-\u036f]/g, "").charAt(0) || "").toUpperCase();
    $("#letters").innerHTML = `<button type="button" data-l="" class="${st.letter ? "" : "on"}">All</button>` + "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(c => `<button type="button" data-l="${c}" class="${st.letter === c ? "on" : ""}">${c}</button>`).join("");
    let list = all.map((x, i) => [x, i + 1]).filter(([x]) => (!st.letter || L0(x) === st.letter) && (!st.pics || x[3]) && matches(x) && (!q || x.slice(8).concat(x[0]).join(" ").toLowerCase().includes(q)));
    if (st.sort === "n") list.sort((a, b) => a[0][0].localeCompare(b[0][0], "en", { numeric: true, sensitivity: "base" }));
    else if (st.sort === "y") list = list.filter(([x]) => x[2]).sort((a, b) => a[0][2] - b[0][2]);
    else if (st.sort === "-y") list = list.filter(([x]) => x[2]).sort((a, b) => b[0][2] - a[0][2]);
    else if (st.sort === "f") list = list.filter(([x]) => x[7]).sort((a, b) => b[0][7] - a[0][7]);
    else if (st.sort === "an") list.sort((a, b) => (+a[0][6] || 999) - (+b[0][6] || 999));
    const shown = list.slice(0, st.limit);
    $("#active").innerHTML = st.filters.map(([b, v], i) => `<button type="button" data-i="${i}">${esc(b)}: <b>${esc(label(b, v))}</b> ✕</button>`).join("") + (st.filters.length > 1 ? `<button type="button" data-i="all">Clear all</button>` : "");
    $("#count").textContent = `${list.length.toLocaleString("en")} of ${all.length.toLocaleString("en")} ${T.n.toLowerCase()}` + (list.length > shown.length ? `, showing ${shown.length}` : "");
    $("#grid").innerHTML = shown.map(([x, r]) => card(kind, x, st.sort === "s" && !st.filters.length && !q ? r : 0)).join("") || `<p class="muted">Nothing matches. Try another word or remove a filter.</p>`;
    $("#more").hidden = list.length <= shown.length;
  }
  if (kind === "element") { const o = document.createElement("option"); o.value = "an"; o.textContent = "Atomic number"; $("#sort").appendChild(o); }
  $("#bytabs").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; st.by = b.dataset.by; st.gq = ""; $("#gq").value = ""; renderGroups(); });
  $("#glist").addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (!b) return; const v = b.dataset.v, i = st.filters.findIndex(f => f[0] === st.by && f[1] === v); if (i >= 0) st.filters.splice(i, 1); else st.filters = st.filters.filter(f => f[0] !== st.by).concat([[st.by, v]]); st.limit = 60; renderGroups(); render(); window.scrollTo({ top: $("#count").offsetTop - 120, behavior: "smooth" }); });
  $("#active").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.i === "all") st.filters = []; else st.filters.splice(+b.dataset.i, 1); st.limit = 60; renderGroups(); render(); });
  $("#gq").addEventListener("input", e => { st.gq = e.target.value.trim(); renderGroups(); });
  $("#q").addEventListener("input", e => { st.q = e.target.value.trim(); st.limit = 60; render(); });
  $("#sort").addEventListener("change", e => { st.sort = e.target.value; st.limit = 60; render(); });
  $("#pics").addEventListener("change", e => { st.pics = e.target.checked; st.limit = 60; render(); });
  $("#more").addEventListener("click", () => { st.limit += 60; render(); });
  $("#letters").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; st.letter = b.dataset.l; st.limit = 60; render(); });
})();
