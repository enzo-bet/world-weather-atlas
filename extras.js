// Extra tools for every atlas page: Compare and Print buttons in the detail window
(function () {
  "use strict";
  if (!window.MA) return;
  const css = `.ex-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.ex-btns a,.ex-btns button{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--border);background:var(--surface);color:var(--text);border-radius:999px;padding:6px 12px;font:600 13px var(--sans);cursor:pointer;text-decoration:none}
@media print{body.ex-print>*:not(#dmodal){display:none!important}body.ex-print #dmodal{position:static!important;inset:auto!important;background:none!important;display:block!important}body.ex-print .dpanel{max-height:none!important;overflow:visible!important;box-shadow:none!important;border:0!important;background:#fff!important;color:#111!important;width:100%!important;max-width:none!important}body.ex-print .dpanel *{color:#111!important}body.ex-print .dclose,body.ex-print .ex-btns,body.ex-print .links{display:none!important}body.ex-print .dchip{border:1px solid #999!important;background:none!important}body.ex-print .dpic img{max-height:340px;object-fit:contain}body.ex-print #ex-foot{display:block!important}}#ex-foot{display:none;margin-top:14px;font-size:11px}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  window.addEventListener("atlas:detail", e => {
    const { k, x } = e.detail || {}; const box = document.querySelector("#dbody .links"); if (!box || !x) return;
    const old = document.querySelector("#dbody .ex-btns"); if (old) old.remove();
    box.insertAdjacentHTML("afterend", `<div class="ex-btns"><a href="compare.html?a=${k}:${x[1]}">⚖️ Compare</a><button type="button" id="ex-print">🖨️ Print fact card</button></div><p id="ex-foot">${MA.esc(document.title.split(" · ").pop())} · ${MA.esc(location.host)} · Facts from Wikidata (CC0) and Wikipedia (CC BY-SA)</p>`);
    document.getElementById("ex-print").onclick = () => { document.body.classList.add("ex-print"); setTimeout(() => { window.print(); }, 50); };
  });
  window.addEventListener("afterprint", () => document.body.classList.remove("ex-print"));
})();
