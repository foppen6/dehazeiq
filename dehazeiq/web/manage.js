/* DeHazeIQ – lagring, exportmapp, bildtexter, projekthantering och åtgärdsnotiser. */
"use strict";

/* ================= notis med knappar (Ångra, Öppna mappen …) ================= */
function actionToast(msg, actions = [], ms = 9000) {
  let el = document.getElementById("atoast");
  if (!el) { el = document.createElement("div"); el.id = "atoast"; el.className = "atoast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.innerHTML = `<span class="grow">${esc(msg)}</span>${actions.map((a, k) => `<button class="btn small ${k === 0 ? "primary" : ""}" data-atk="${k}">${esc(a.label)}</button>`).join("")}<button class="btn icon small" data-atk="x" aria-label="Stäng">×</button>`;
  el.hidden = false;
  el._actions = actions;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.hidden = true; }, ms);
}
document.addEventListener("click", async (ev) => {
  const b = ev.target.closest && ev.target.closest("#atoast [data-atk]");
  if (!b) return;
  const el = document.getElementById("atoast");
  const k = b.dataset.atk;
  if (k === "x") { el.hidden = true; return; }
  const a = (el._actions || [])[Number(k)];
  if (!a) return;
  try { await a.fn(); } catch (e) { fail(e); }
  if (!a.keep) el.hidden = true;
});
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast("Kopierat.", true); }
  catch (_) {
    const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast("Kopierat.", true); } catch (__) { toast("Kunde inte kopiera – markera texten och kopiera själv."); }
    ta.remove();
  }
}
async function revealPath(path) { await api("POST", "/api/reveal", { path }); }

/* ================= programinställningar ================= */
state.prefs = null;
async function loadPrefs() { try { state.prefs = await api("GET", "/api/prefs"); } catch (_) { state.prefs = {}; } return state.prefs; }

/* ================= bildtext i exportrutan ================= */
async function loadCaption(propId, platform, lang) {
  const key = `${propId}|${platform}|${lang}`;
  state.capCache = state.capCache || {};
  if (state.capCache[key]) return state.capCache[key];
  const c = await api("POST", `/api/p/${state.pid}/proposal/${propId}/caption`, { platform, lang });
  state.capCache[key] = c;
  return c;
}
function captionBox() {
  const xm = state.xm;
  if (!xm || xm.ids.length !== 1 || !xm.platforms.length) return "";
  const pf = xm.capPlat && xm.platforms.includes(xm.capPlat) ? xm.capPlat : xm.platforms[0];
  xm.capPlat = pf;
  const key = `${xm.ids[0]}|${pf}|${xm.langs[0] || "sv"}`;
  const c = (state.capCache || {})[key];
  if (!c) loadCaption(xm.ids[0], pf, xm.langs[0] || "sv").then(() => { if (state.xm) drawExportModal(); }).catch(() => {});
  const pfs = platforms();
  return `<details class="capbox" ${xm.capOpen ? "open" : ""} data-capdetails><summary>Bildtext och hashtags till inlägget</summary>
    ${xm.platforms.length > 1 ? `<div class="chips" style="margin:8px 0">${xm.platforms.map((k) => `<button class="chip" data-capplat="${k}" aria-pressed="${k === pf}">${esc(pfs[k].label)}</button>`).join("")}</div>` : ""}
    <textarea class="field captext" id="capText" rows="7" aria-label="Bildtext">${c ? esc(c.full) : "Skriver …"}</textarea>
    <div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><small class="muted">Sparas också som textfil bredvid filmen. Redigera fritt innan du kopierar.</small>
      <button class="btn small" data-capcopy>Kopiera</button></div></details>`;
}
function exportWhere() {
  if (remote()) return `<div class="xwhere"><span class="muted">Filmerna sparas på datorn. Tryck "Spara på enheten" när de är klara för att få dem hit.</span></div>`;
  const pr = state.prefs || {};
  if (!state.prefs) loadPrefs().then(() => { if (state.xm) drawExportModal(); else if (state.view === "export") render(); });
  const proj = P() || {};
  const dest = proj.export_to || proj.renders_dir || "";
  const own = !!pr.export_dir;
  return `<div class="xwhere ${own && proj.export_to_ok === false ? "bad" : ""}">
    <div class="row" style="gap:10px;align-items:flex-start;flex-wrap:nowrap">${icon("folder", 20)}
      <div class="stack" style="gap:2px;min-width:0;flex:1">
        <b>Filmerna sparas i</b>
        <span class="num xpath">${esc(dest || "projektmappen")}</span>
        ${own && proj.export_to_ok === false ? '<small style="color:var(--bad,#ff6b6b)">Mappen finns inte just nu (utkopplad disk?) – filmerna hamnar i projektmappen tills du väljer en annan.</small>' : ""}
        ${!own ? '<small class="muted">Projektmappen. Välj en egen mapp, t.ex. Skrivbordet eller iCloud Drive.</small>' : ""}
      </div></div>
    <div class="row" style="gap:6px;flex-wrap:wrap">
      <button class="btn small primary" data-xdir="pick">${own ? "Byt mapp …" : "Välj mapp …"}</button>
      ${dest ? `<button class="btn small" data-xdir="show">${esc(revealLabel())}</button>` : ""}
      ${own ? `<button class="btn small" data-xdir="clear" title="Spara i projektmappen igen">Projektmappen</button>
        <label class="row" style="gap:6px;font-size:13px"><input type="checkbox" data-xdir="sub" ${pr.export_subfolder ? "checked" : ""} style="accent-color:var(--accent)">Undermapp per projekt</label>` : ""}
    </div></div>`;
}
async function pickExportDir(mode) {
  let dir = "";
  if (mode === "pick") {
    try { const r = await api("POST", "/api/choose", { kind: "folder" }); dir = (r.paths || [])[0] || ""; } catch (e) { return fail(e); }
    if (!dir) return undefined;
  }
  try {
    state.prefs = await api("POST", "/api/prefs", { export_dir: dir });
    await loadProject(state.pid);
    toast(dir ? `Filmerna sparas nu i ${dir}` : "Filmerna sparas i projektmappen.", true);
  } catch (e) { fail(e); }
  return state.xm ? drawExportModal() : render();
}
document.addEventListener("click", async (ev) => {
  const t = ev.target.closest && ev.target.closest("[data-xdir]");
  if (!t || t.type === "checkbox") return;
  ev.preventDefault(); ev.stopPropagation();
  const m = t.dataset.xdir;
  if (m === "pick" || m === "clear") return pickExportDir(m);
  if (m === "show") { const proj = P() || {}; try { await revealPath(proj.export_to_ok ? proj.export_to : proj.renders_dir); } catch (e) { fail(e); } }
  return undefined;
}, true);
document.addEventListener("change", async (ev) => {
  if (!ev.target.matches || !ev.target.matches('[data-xdir="sub"]')) return;
  try { state.prefs = await api("POST", "/api/prefs", { export_subfolder: ev.target.checked }); await loadProject(state.pid); } catch (e) { fail(e); }
  if (state.xm) drawExportModal(); else render();
});
// lägg bildtext och exportmapp i exportrutan
const _drawExportModal0 = drawExportModal;
drawExportModal = function () {  // eslint-disable-line no-global-assign
  _drawExportModal0();
  const card = document.querySelector(".xmodal");
  if (!card || !state.xm) return;
  const foot = card.querySelector("p.muted");
  const extra = document.createElement("div");
  extra.className = "stack"; extra.style.gap = "10px";
  extra.innerHTML = captionBox();
  if (foot) foot.before(extra);
  const h = card.querySelector("h2");
  if (h) h.insertAdjacentHTML("afterend", exportWhere());
};
document.addEventListener("click", (ev) => {
  const t = ev.target.closest && ev.target.closest("[data-capplat], [data-capcopy]");
  if (!t || !state.xm) return;
  ev.preventDefault(); ev.stopPropagation();
  if (t.dataset.capplat) { state.xm.capPlat = t.dataset.capplat; state.xm.capOpen = true; return drawExportModal(); }
  const ta = document.getElementById("capText");
  if (ta) copyText(ta.value);
  return undefined;
}, true);
document.addEventListener("toggle", (ev) => {
  if (ev.target.matches && ev.target.matches("[data-capdetails]") && state.xm) state.xm.capOpen = ev.target.open;
}, true);

/* ================= lagring och export ================= */
const fmtBytes = (n) => {
  if (!n) return "0 MB";
  if (n >= 1e9) return `${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1).replace(".", ",")} GB`;
  return `${Math.max(1, Math.round(n / 1e6))} MB`;
};
const CAT_COLORS = { proxies: "#3BC8D8", views: "#7C9CFF", pano: "#9A7CFF", previews: "#F5B94A", exports: "#5DD39E",
  shots: "#FF8A65", cache: "#A0A7B4", analysis: "#E86FB0", other: "#55606F" };
async function loadStorage() {
  try { state.storage = await api("GET", "/api/storage"); } catch (e) { state.storage = { projects: [], error: e.message }; }
  if (state.view === "storage") render();
}
function viewStorage() {
  if (!state.storage) { loadStorage(); if (!state.prefs) loadPrefs().then(() => render()); return '<main class="main"><div class="empty">Räknar …</div></main>'; }
  const st = state.storage, pr = state.prefs || {};
  const sel = new Set(state.stSel || []);
  const total = st.projects.reduce((a, p) => a + p.total, 0);
  const cats = st.cats || {};
  const bar = (u, max) => `<div class="stbar">${Object.keys(cats).filter((k) => u[k]).map((k) => `<span title="${esc(cats[k])}: ${fmtBytes(u[k])}" style="width:${(u[k] / max * 100).toFixed(2)}%;background:${CAT_COLORS[k]}"></span>`).join("")}</div>`;
  const max = Math.max(1, ...st.projects.map((p) => p.total));
  const rows = st.projects.map((p) => `<div class="strow ${sel.has(p.id) ? "on" : ""}">
      <label class="row" style="gap:10px;min-width:0"><input type="checkbox" data-stsel="${esc(p.id)}" ${sel.has(p.id) ? "checked" : ""} style="width:18px;height:18px;accent-color:var(--accent)">
        <span class="stack" style="gap:2px;min-width:0"><b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.name)}${p.archived ? ' <span class="tag">Arkiverat</span>' : ""}</b>
        <small class="muted">${p.clips} klipp · ${p.proposals} förslag · senast ${new Date(p.touched * 1000).toLocaleDateString("sv-SE")}</small></span></label>
      <div class="stack" style="gap:4px;min-width:0">${bar(p.used, max)}<small class="muted">${Object.keys(cats).filter((k) => p.used[k] > 2e6).map((k) => `${esc(cats[k])} ${fmtBytes(p.used[k])}`).join(" · ")}</small></div>
      <b class="num" style="text-align:right">${fmtBytes(p.total)}</b></div>`).join("");
  const legend = Object.keys(cats).map((k) => `<span class="row" style="gap:6px;font-size:12px"><i style="width:10px;height:10px;border-radius:3px;background:${CAT_COLORS[k]}"></i>${esc(cats[k])}</span>`).join("");
  const n = sel.size;
  const tab = state.storeTab || "storage";
  const exportCard = `<section class="box stack" style="gap:12px" id="stExport">
      <h2 style="font-size:17px">Exportmapp</h2>
      <p class="muted" style="margin:0;font-size:14px">Färdiga filmer (med omslag, undertexter och bildtext) kopieras hit – t.ex. Skrivbordet, iCloud Drive eller en mapp som synkas till mobilen. Utan vald mapp ligger de i projektmappen.</p>
      <div class="row" style="gap:8px;flex-wrap:wrap"><b class="num" style="word-break:break-all">${pr.export_dir ? esc(pr.export_dir) : "Ingen vald – projektmappen"}</b>
        <button class="btn small primary" data-act="pick-exportdir">Välj mapp</button>${pr.export_dir ? '<button class="btn small" data-act="clear-exportdir">Använd projektmappen</button>' : ""}</div>
      <label class="row" style="gap:10px"><input type="checkbox" data-pref="export_subfolder" ${pr.export_subfolder !== false ? "checked" : ""} style="width:18px;height:18px;accent-color:var(--accent)">En undermapp per projekt</label>
      <label class="row" style="gap:10px"><input type="checkbox" data-pref="caption_file" ${pr.caption_file !== false ? "checked" : ""} style="width:18px;height:18px;accent-color:var(--accent)">Spara bildtext och hashtags som textfil bredvid filmen</label>
      <label class="row" style="gap:10px">Städa bort tillfälliga filer äldre än
        <select class="selfield" data-pref="autoclean_days" style="width:auto">${[[0, "aldrig"], [7, "7 dagar"], [14, "14 dagar"], [30, "30 dagar"]].map(([v, l]) => `<option value="${v}" ${Number(pr.autoclean_days ?? 14) === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    </section>`;
  return `<main class="main wide" style="max-width:1100px">
    <div class="spread"><div class="head"><h1>Lagring och export</h1>
      <p class="lead">Projekten tar <b>${fmtBytes(total)}</b>${st.disk && st.disk.free ? ` · ${fmtBytes(st.disk.free)} ledigt på disken` : ""}${st.other ? ` · AI-modeller ${fmtBytes(st.other.models)} · musik ${fmtBytes(st.other.music)}` : ""}.</p></div>
      <button class="btn" data-act="storage-refresh">Räkna om</button></div>
    ${tab === "export" ? exportCard : ""}
    <section class="stack" style="gap:8px">
      <div class="spread" style="gap:10px;flex-wrap:wrap"><div class="row" style="gap:12px;flex-wrap:wrap">${legend}</div>
        <button class="btn small" data-act="st-all">${n === st.projects.length && n ? "Avmarkera alla" : "Markera alla"}</button></div>
      <div class="stlist">${rows || '<div class="empty">Inga projekt.</div>'}</div>
    </section>
    <section class="box stack" style="gap:10px">
      <b>${n ? `${n} projekt markerade` : "Markera projekt för att städa"}</b>
      <div class="stopts">
        <button class="btn" data-stclean="light" ${n ? "" : "disabled"}><b>Städa</b><small>Förhandsvisningar (utom favoriternas), klippförhandsvisningar och tillfälliga filer. Görs om automatiskt vid behov.</small></button>
        <button class="btn" data-stclean="exports" ${n ? "" : "disabled"}><b>Städa + exporter</b><small>Som Städa, plus exporterade filmer som redan finns i exportmappen.</small></button>
        <button class="btn" data-stclean="archive" ${n ? "" : "disabled"}><b>Arkivera</b><small>Som ovan, plus proxyfilerna (för klipp där originalet finns kvar). Analys, förslag och exporter behålls – återställ när du vill redigera igen.</small></button>
      </div></section>
    ${tab === "export" ? "" : exportCard}
  </main>`;
}
document.addEventListener("click", async (ev) => {
  const t = ev.target.closest && ev.target.closest("[data-act='storage-open'], [data-act='storage-refresh'], [data-act='st-all'], [data-stclean], [data-act='pick-exportdir'], [data-act='clear-exportdir'], [data-act='unarchive']");
  if (!t) return;
  ev.preventDefault(); ev.stopPropagation();
  const act = t.dataset.act;
  if (act === "storage-open") {
    $("#modal").hidden = true; state.xm = null;
    state.storeTab = t.dataset.storetab || "storage"; state.storage = null; state.prevView = state.view; state.view = "storage";
    return render();
  }
  if (act === "storage-refresh") { state.storage = null; return render(); }
  if (act === "st-all") { const all = state.storage.projects.map((p) => p.id); state.stSel = (state.stSel || []).length === all.length ? [] : all; return render(); }
  if (act === "unarchive") {
    try { await api("POST", `/api/p/${state.pid}/unarchive`, {}); state.expectJob = true; toast("Återställer proxyfilerna – det tar en stund.", true); await pollJob(); } catch (e) { fail(e); }
    return undefined;
  }
  if (act === "pick-exportdir" || act === "clear-exportdir") {
    let dir = "";
    if (act === "pick-exportdir") {
      try { const r = await api("POST", "/api/choose", { kind: "folder" }); dir = (r.paths || [])[0] || r.path || ""; } catch (e) { return fail(e); }
      if (!dir) return undefined;
    }
    try { state.prefs = await api("POST", "/api/prefs", { export_dir: dir }); toast(dir ? "Exporterna kopieras dit från och med nu." : "Exporterna ligger i projektmappen.", true); } catch (e) { fail(e); }
    return render();
  }
  const level = t.dataset.stclean;
  if (level) {
    const ids = state.stSel || [];
    if (!ids.length) return undefined;
    if (level !== "light" && state.stAsk !== level) { state.stAsk = level; t.classList.add("danger"); toast("Tryck en gång till för att bekräfta."); setTimeout(() => { state.stAsk = null; }, 3000); return undefined; }
    state.stAsk = null;
    t.disabled = true;
    try {
      const r = await api("POST", "/api/storage/clean", { ids, level });
      state.storage = r.overview; state.stSel = [];
      toast(`Frigjorde ${fmtBytes(r.freed)}${level === "archive" ? ` – ${r.projects.length} projekt arkiverade` : ""}.`, true);
      await loadProjects();
      if (state.pid) await loadProject(state.pid);
    } catch (e) { fail(e); }
    return render();
  }
  return undefined;
}, true);
document.addEventListener("change", async (ev) => {
  const t = ev.target;
  if (t.dataset && t.dataset.stsel) {
    const s = new Set(state.stSel || []);
    if (t.checked) s.add(t.dataset.stsel); else s.delete(t.dataset.stsel);
    state.stSel = [...s]; return render();
  }
  if (t.dataset && t.dataset.pref) {
    const v = t.type === "checkbox" ? t.checked : Number(t.value);
    try { state.prefs = await api("POST", "/api/prefs", { [t.dataset.pref]: v }); toast("Sparat.", true); } catch (e) { fail(e); }
  }
  return undefined;
});

/* ================= projektmeny på flikarna och sök bland projekt ================= */
const _renderTabs0 = renderTabs;
renderTabs = function () {  // eslint-disable-line no-global-assign
  _renderTabs0();
  const nav = $("#ptabs");
  if (!nav || nav.hidden) return;
  const act = nav.querySelector(".ptab.active");
  if (act && !remote() && !act.querySelector(".ptmore")) {
    const b = document.createElement("span");
    b.className = "ptmore"; b.setAttribute("role", "button"); b.tabIndex = 0;
    b.dataset.ptmenu = act.dataset.ptab; b.title = "Projektmeny"; b.setAttribute("aria-label", "Projektmeny"); b.textContent = "⋯";
    act.appendChild(b);
  }
  (state.projects || []).forEach((p) => {
    const tab = nav.querySelector(`.ptab[data-ptab="${CSS.escape(p.id)}"] .ptname`);
    if (tab && p.archived && !tab.querySelector(".ptarch")) tab.insertAdjacentHTML("beforeend", ' <span class="ptarch" title="Arkiverat">🗄</span>');
  });
  if (!remote() && !nav.querySelector("[data-act='storage-open']")) {
    nav.insertAdjacentHTML("beforeend", '<button class="ptab add" data-act="storage-open" title="Lagring, städning och exportmapp">Lagring</button>');
  }
};
function openProjectMenu(pid, anchor) {
  const p = (state.projects || []).find((x) => x.id === pid);
  if (!p) return;
  let m = document.getElementById("pmenu");
  if (!m) { m = document.createElement("div"); m.id = "pmenu"; m.className = "pmenu"; m.setAttribute("role", "menu"); document.body.appendChild(m); }
  m.innerHTML = `<button role="menuitem" data-rename="${esc(pid)}">Byt namn</button>
    ${p.archived ? `<button role="menuitem" data-act="unarchive">Återställ arkiverat projekt</button>` : `<button role="menuitem" data-pmarchive="${esc(pid)}">Arkivera (frigör plats)</button>`}
    <button role="menuitem" data-act="storage-open">Lagring och städning</button>
    <button role="menuitem" class="danger" data-delete="${esc(pid)}">Ta bort projektet</button>`;
  const r = anchor.getBoundingClientRect();
  m.style.left = `${Math.min(window.innerWidth - 230, Math.max(8, r.left))}px`;
  m.style.top = `${r.bottom + 6}px`;
  m.hidden = false;
}
document.addEventListener("click", async (ev) => {
  const menuBtn = ev.target.closest && ev.target.closest("[data-ptmenu]");
  const m = document.getElementById("pmenu");
  if (menuBtn) { ev.preventDefault(); ev.stopPropagation(); return openProjectMenu(menuBtn.dataset.ptmenu, menuBtn); }
  if (m && !m.hidden) {
    const arch = ev.target.closest && ev.target.closest("[data-pmarchive]");
    m.hidden = true;
    if (arch) {
      ev.preventDefault(); ev.stopPropagation();
      const pid = arch.dataset.pmarchive;
      try {
        const r = await api("POST", "/api/storage/clean", { ids: [pid], level: "archive" });
        toast(`Projektet är arkiverat – frigjorde ${fmtBytes(r.freed)}.`, true);
        await loadProjects(); if (state.pid === pid) await loadProject(pid);
        render();
      } catch (e) { fail(e); }
    }
  }
  return undefined;
}, true);
document.addEventListener("contextmenu", (ev) => {
  const tab = ev.target.closest && ev.target.closest(".ptab[data-ptab]");
  if (!tab || remote()) return;
  ev.preventDefault();
  openProjectMenu(tab.dataset.ptab, tab);
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") { const m = document.getElementById("pmenu"); if (m) m.hidden = true; }
  const b = ev.target.closest && ev.target.closest("[data-ptmenu]");
  if (b && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); openProjectMenu(b.dataset.ptmenu, b); }
});
// sökfält i projektlistan när det finns många projekt
document.addEventListener("input", (ev) => {
  if (ev.target.id !== "projSearch") return;
  state.projQ = ev.target.value;
  const q = state.projQ.trim().toLowerCase();
  document.querySelectorAll(".side .proj-row").forEach((row) => {
    const n = (row.querySelector(".proj span") || {}).textContent || "";
    row.hidden = !!q && !n.toLowerCase().includes(q);
  });
});

/* ================= ta bort exporterade filmer ================= */
function askDeleteExport(name, propId) {
  const pr = state.prefs || {};
  const isVideo = /\.mp4$/i.test(name);
  const hasCopy = !!pr.export_dir && P() && P().export_to_ok;
  const m = $("#modal");
  m.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="delxTitle">
    <h2 id="delxTitle" style="font-size:18px">Ta bort ${isVideo ? "filmen" : "filen"}?</h2>
    <p style="margin:0;word-break:break-all"><b>${esc(name)}</b></p>
    <p class="muted" style="margin:0;font-size:14px">${isVideo ? "Omslaget, undertexterna, bildtexten och tidslinjen som hör till tas också bort." : ""} Förslaget finns kvar – du kan exportera igen när du vill.</p>
    ${hasCopy ? `<label class="row" style="gap:10px"><input type="checkbox" id="delxCopy" style="width:18px;height:18px;accent-color:var(--accent)">Ta också bort kopian i exportmappen (${esc(P().export_to)})</label>` : ""}
    <div class="row" style="justify-content:flex-end"><button class="btn" data-act="modal-close">Avbryt</button>
      <button class="btn danger" data-delxgo="${esc(name)}" data-delxprop="${esc(propId)}">${icon("trash", 15)}Ta bort</button></div></div>`;
  m.hidden = false;
}
document.addEventListener("click", async (ev) => {
  const t = ev.target.closest && ev.target.closest("[data-delexp], [data-delxgo]");
  if (!t) return;
  ev.preventDefault(); ev.stopPropagation();
  if (t.dataset.delexp) {
    if (!state.prefs) await loadPrefs();
    return askDeleteExport(t.dataset.delexp, t.dataset.delprop);
  }
  const copy = !!($("#delxCopy") && $("#delxCopy").checked);
  try {
    t.disabled = true;
    const r = await api("POST", `/api/p/${state.pid}/proposal/${t.dataset.delxprop}/delexport`, { file: t.dataset.delxgo, copy });
    $("#modal").hidden = true;
    await loadProject(state.pid);
    toast(`Borttaget: ${r.removed.length} fil${r.removed.length === 1 ? "" : "er"}${copy ? " (även i exportmappen)" : ""}.`, true);
    render();
  } catch (e) { t.disabled = false; fail(e); }
  return undefined;
}, true);
document.addEventListener("change", (ev) => {
  if (ev.target.matches && ev.target.matches("[data-expall]")) { state.expAll = ev.target.checked; render(); }
});
