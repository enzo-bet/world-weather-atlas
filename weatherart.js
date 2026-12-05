/* World Weather Atlas: drawings for entries with no free photo, picked from what the entry is. */
(function () {
  "use strict";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const hueOf = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
  const cloudP = (x, y, s, f) => `<path d="M${x} ${y}a${14 * s} ${14 * s} 0 0 1 ${4 * s}-${27 * s}a${20 * s} ${20 * s} 0 0 1 ${38 * s} ${6 * s}a${12 * s} ${12 * s} 0 0 1 ${2 * s} ${21 * s}z" fill="${f}"/>`;
  const E = {
    sun: h => `<circle cx="110" cy="74" r="26" fill="#fbbf24"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${110 + Math.cos(a) * 34} ${74 + Math.sin(a) * 34}L${110 + Math.cos(a) * 46} ${74 + Math.sin(a) * 46}" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/>`; }).join("")}`,
    cloud: h => `${cloudP(66, 100, 2, "#e8f1f8")}${cloudP(100, 76, 1.2, "#fff")}`,
    storm: h => `${cloudP(64, 84, 2, "#7d8a99")}<path d="M112 84l-14 24h14l-8 22 26-32h-14l8-14z" fill="#fbbf24"/>${[78, 146].map(x => `<path d="M${x} 92l-6 14" stroke="#7ec8f2" stroke-width="4" stroke-linecap="round"/>`).join("")}`,
    cyclone: h => `<circle cx="110" cy="74" r="8" fill="#ecf5fc"/>${[0, 1, 2].map(i => `<path d="M110 74m0 -${16 + i * 12}a${16 + i * 12} ${16 + i * 12} 0 0 1 ${16 + i * 12} ${16 + i * 12}" stroke="hsl(${h} 70% ${75 - i * 12}%)" stroke-width="7" fill="none" stroke-linecap="round" transform="rotate(${i * 120} 110 74)"/><path d="M110 74m0 ${16 + i * 12}a${16 + i * 12} ${16 + i * 12} 0 0 1 -${16 + i * 12} -${16 + i * 12}" stroke="hsl(${h} 70% ${75 - i * 12}%)" stroke-width="7" fill="none" stroke-linecap="round" transform="rotate(${i * 120} 110 74)"/>`).join("")}`,
    tornado: h => `${[[60, 160, 30], [70, 150, 46], [82, 138, 62], [92, 128, 78], [100, 120, 94], [106, 114, 110], [108, 112, 124]].map(([a, b, y]) => `<path d="M${a} ${y}q${(b - a) / 2} 8 ${b - a} 0" stroke="#9fb2c9" stroke-width="7" fill="none" stroke-linecap="round"/>`).join("")}`,
    snow: h => `${[0, 60, 120].map(a => `<path d="M110 74m0 -42v84" stroke="#bfe6ff" stroke-width="6" stroke-linecap="round" transform="rotate(${a} 110 74)"/><path d="M98 42l12 10 12-10M98 106l12-10 12 10" stroke="#bfe6ff" stroke-width="4" fill="none" transform="rotate(${a} 110 74)"/>`).join("")}`,
    wave: h => `${[50, 74, 98].map((y, i) => `<path d="M50 ${y}q15-14 30 0t30 0t30 0t30 0" stroke="hsl(${200 + i * 10} 75% ${65 - i * 10}%)" stroke-width="8" fill="none" stroke-linecap="round"/>`).join("")}`,
    heat: h => `<rect x="100" y="24" width="20" height="74" rx="10" fill="#e8f1f8" stroke="#7d8a99" stroke-width="3"/><circle cx="110" cy="108" r="18" fill="#ff5a3c" stroke="#7d8a99" stroke-width="3"/><rect x="105" y="50" width="10" height="58" fill="#ff5a3c"/>${[40, 56, 72].map(y => `<path d="M124 ${y}h10" stroke="#7d8a99" stroke-width="3"/>`).join("")}`,
    drought: h => `<rect x="52" y="86" width="116" height="38" fill="#c79a5b"/><path d="M60 98l18 8 10-6 14 10M120 96l12 12 16-8 12 10M70 116l20-4 12 8" stroke="#7a5426" stroke-width="2.5" fill="none"/><circle cx="148" cy="46" r="18" fill="#fbbf24"/>`,
    wind: h => `${[[56, 52, 120], [48, 76, 140], [62, 100, 110]].map(([x, y, w]) => `<path d="M${x} ${y}h${w}a12 12 0 1 0 -12 -12" stroke="hsl(${h} 50% 75%)" stroke-width="6" fill="none" stroke-linecap="round"/>`).join("")}`,
    rainbow: h => `${["#ff5a5f", "#ffb347", "#fbbf24", "#2fd475", "#38bdf8", "#a78bfa"].map((c, i) => `<path d="M${50 + i * 8} 118a${60 - i * 8} ${60 - i * 8} 0 0 1 ${120 - i * 16} 0" stroke="${c}" stroke-width="8" fill="none"/>`).join("")}`,
    globe: h => `<circle cx="110" cy="74" r="46" fill="#1d4766"/><path d="M80 52q20-6 30 4t26-4q10 10 4 22t-20 6q-14 14-24 4t-16-32z" fill="#2fd475"/><path d="M64 74h92" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 4"/>`,
    gauge: h => `<circle cx="110" cy="78" r="44" fill="#e8f1f8" stroke="#7d8a99" stroke-width="4"/>${Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.8 + i * 0.175); return `<path d="M${110 + Math.cos(a) * 34} ${78 + Math.sin(a) * 34}L${110 + Math.cos(a) * 40} ${78 + Math.sin(a) * 40}" stroke="#7d8a99" stroke-width="3"/>`; }).join("")}<path d="M110 78L${110 + Math.cos(h / 60) * 30} ${78 - Math.abs(Math.sin(h / 60)) * 30}" stroke="#ff5a3c" stroke-width="4" stroke-linecap="round"/><circle cx="110" cy="78" r="5" fill="#16293c"/>`,
    scientist: h => `<circle cx="110" cy="42" r="14" fill="#f1c9a5"/><path d="M84 124q0-56 26-56t26 56z" fill="#e8f1f8"/>${cloudP(132, 52, 0.8, "hsl(" + h + " 50% 75%)")}`
  };
  function pick(k, x) {
    const t = (String(x[0] || "") + " " + String(x[9] || "")).toLowerCase();
    if (k === "cloud") return "cloud";
    if (k === "wind") return "wind";
    if (k === "phenom") return /rainbow|halo|glory|arc|aurora|sun dog|optical/.test(t) ? "rainbow" : /lightning|thunder/.test(t) ? "storm" : /snow|hail|frost|ice/.test(t) ? "snow" : "cloud";
    if (k === "climate") return "globe";
    if (k === "instrument") return /thermo/.test(t) ? "heat" : /anemo|wind/.test(t) ? "wind" : "gauge";
    if (k === "cyclone") return "cyclone";
    if (k === "tornado") return /tornado/.test(t) ? "tornado" : "storm";
    if (k === "winter") return "snow";
    if (k === "flood") return "wave";
    if (k === "heat") return /drought|dust/.test(t) ? "drought" : /cold|freeze|frost/.test(t) ? "snow" : "heat";
    return "scientist";
  }
  function draw(k, x) {
    const name = String(x[0] || ""), h = hueOf(name);
    return `<svg class="cardsvg" viewBox="0 0 220 160" preserveAspectRatio="xMidYMid meet" role="img"><circle cx="110" cy="74" r="62" fill="hsl(${h} 50% 35%)" opacity=".28"/>${E[pick(k, x)](h)}<text x="110" y="148" text-anchor="middle" font-size="${name.length > 28 ? 7.5 : 9}" font-weight="700" fill="#ecf5fc" font-family="Inter, sans-serif">${esc(name.length > 40 ? name.slice(0, 39) + "…" : name)}</text></svg>`;
  }
  window.WeatherArt = { draw, E };
})();