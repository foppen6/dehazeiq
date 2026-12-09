/* DeHazeIQ – gränssnitt (vanilla JS, inga beroenden) */
"use strict";

const STYLE_INFO = {
  auto: { label: "Låt AI föreslå", desc: "Tre olika stilar utifrån materialet", sw: "#1B3E48" },
  cinematic: { label: "Cinematisk", desc: "Långa tagningar, mjuk färg", sw: "#2A2418", color: "#E3B76A",
    long: "Lugna tagningar, toningar i början och slutet och varm färgprofil." },
  action: { label: "Action", desc: "Högt tempo, klipp i takt", sw: "#3A1E1A", color: "#EE8A6B",
    long: "Korta klipp som följer musikens takt, med fokus på rörelse och energi." },
  calm: { label: "Lugn natur", desc: "Långsamt, berättande", sw: "#16302A", color: "#6FD3A5",
    long: "Få och långa klipp med naturliga färger. Originalljudet hörs svagt under musiken." },
  widescreen: { label: "Filmisk bredbild", desc: "Svarta kanter, dämpade färger", sw: "#15191E", color: "#C9B48A",
    long: "Som en biofilm: svarta kanter upptill och nertill, dämpade färger och långsamma toningar." },
  vintage: { label: "Vintage Super 8", desc: "Varmt, filmkorn, fladder", sw: "#3A2A1A", color: "#E7B37A",
    long: "Varma blekta färger, filmkorn, glöd och lite ojämn bild som från en gammal projektor." },
  musicvideo: { label: "Musikvideo", desc: "Klipp exakt på takten, blixtar", sw: "#2A1030", color: "#E86BD8",
    long: "Mycket korta klipp exakt på musikens slag, zoomryck på varje klipp och blixt på kraftiga slag." },
  ambient: { label: "Ambient", desc: "Mycket lugnt, bara naturljud", sw: "#0E2228", color: "#6FC3D0",
    long: "Mycket långa tagningar, långsamma toningar, bara originalljudet och ingen text. För avkoppling." },
  vlog: { label: "Vlogg", desc: "Tidsordning, \"Dag 1\", stämning", sw: "#1F2A22", color: "#9BD48A",
    long: "Resan i tidsordning med dagsskyltar, snabbt men inte stressigt, lite snabbspolning." },
  minimal: { label: "Minimal", desc: "Inga effekter, bara bra klipp", sw: "#202428", color: "#D7DEE5",
    long: "Raka klipp, naturliga färger och inga effekter – bara ett snyggt urval." },
  documentary: { label: "Dokumentär", desc: "Seriöst, långa tagningar, artnamn", sw: "#1E2A30", color: "#A9C7D6",
    long: "Översikt, djuret, detaljer och beteende. Långa tagningar, raka klipp, artnamn som textskylt och originalljud." },
  playful: { label: "Lekfull", desc: "Roliga ögonblick, fart och frysbilder", sw: "#3A2A12", color: "#F2C14E",
    long: "Snabba klipp i takt, snabbspolning, frysbilder och zoomryck med varma, glada färger." },
  trailer: { group: "trailer", label: "Trailer", desc: "Lugn start, textskyltar, allt snabbare", color: "#D9A65B",
    long: "Byggs upp som en filmtrailer: långsamma bilder och svarta toningar, sedan allt kortare klipp mot ett klimax och titeln som slutbild." },
  promo_energy: { group: "promo", label: "Reklam · energi", desc: "Snabbt, stora texter", color: "#E8452C",
    long: "Kort och intensivt: krok i början, säljpunkter i färgade skyltar och en tydlig uppmaning på slutet." },
  promo_premium: { group: "promo", label: "Reklam · premium", desc: "Elegant, lugnt, bredbild", color: "#C9B48A",
    long: "Långsamma toningar, dämpade färger och diskreta texter. För exklusiva upplevelser och varumärken." },
  promo_info: { group: "promo", label: "Reklam · information", desc: "Tydliga punkter", color: "#8FB8D0",
    long: "Lugnt tempo och tydliga textskyltar som förklarar erbjudandet steg för steg." },
  promo_experience: { group: "promo", label: "Reklam · upplevelse", desc: "Känsla före fakta", color: "#E3B76A",
    long: "Visar hur det känns att vara där: rörelse, ljus och folk, med texter som stöd." },
  mv_ballad: { group: "mv", label: "Musikvideo · ballad", desc: "Långa klipp på varannan takt", color: "#B89AE8",
    long: "Lugna klipp som byts på halvtakt, mjuk glöd och toningar. Starkaste bilden på refrängen." },
  mv_glitch: { group: "mv", label: "Musikvideo · glitch", desc: "Snabbt, färgglitch, blixtar", color: "#6BE8D8",
    long: "Mycket snabba klipp, färgkanaler som glider isär och blixtar på slagen. Kortare klipp där musiken är intensiv." },
  mv_lyrics: { group: "mv", label: "Musikvideo · sångtext", desc: "Din sångtext i takt", color: "#E86BD8",
    long: "Klipp i takt med din egen sångtext, en rad i taget. Skriv in texten under Redigera › Text." },
  hookreel: { group: "social", label: "Hook-reel", desc: "Krok direkt, snabbt på takten", color: "#FFE14D",
    long: "En stor krok-text de första sekunderna så att ingen scrollar förbi, snabba klipp på takten och korta texter ord för ord." },
  pov: { group: "social", label: "POV", desc: "”POV: du hittar …”", color: "#FFFFFF",
    long: "Berättat som om tittaren är där: POV-text som skrivs fram, lugnare tempo och personliga rader." },
  beforeafter: { group: "social", label: "Före/efter", desc: "Originalet, sedan AI:ns resultat", color: "#5BD6E8",
    long: "De bästa undervattensklippen visas först som de filmades och sveps sedan över till färdigt resultat – perfekt för att visa vad färgkorrigeringen gör." },
  top5: { group: "social", label: "Topp 5", desc: "Nedräkning 5 → 1", color: "#FF8A5B",
    long: "Fem olika djur eller platser med stora siffror, det bästa sist." },
  loopreel: { group: "social", label: "Loop", desc: "Går runt utan skarv", color: "#9BE86B",
    long: "Sista klippet slutar där det första börjar och musiken tonar inte ut, så filmen går runt och runt – bra för tittartid." },
  photodump: { group: "social", label: "Fotodump", desc: "Massor av korta bilder", color: "#E86BB0",
    long: "Snabb bildkavalkad från resan eller dyket, en bild per slag i musiken." },
  cinereel: { group: "social", label: "Cinematic reel", desc: "Filmkanter, lugn rytm", color: "#C9A86B",
    long: "Stående film med svarta filmkanter, mjuka toningar och filmisk färg." },
};
const STYLE_GROUPS = [["story", "Berättande"], ["social", "Sociala medier"], ["promo", "Reklam"], ["mv", "Musikvideo"], ["trailer", "Trailer"]];
STYLE_INFO.musicvideo.group = "mv";
const isPromo = (p) => /^promo_/.test(p.style || "") || p.style === "trailer";
const FORMAT_INFO = [
  { id: "9:16", name: "Reel / Shorts", sub: "9:16 · Instagram, TikTok", shape: [18, 30] },
  { id: "16:9", name: "YouTube", sub: "16:9 · liggande", shape: [34, 20] },
  { id: "1:1", name: "Kvadrat", sub: "1:1 · flöde", shape: [24, 24] },
  { id: "4:5", name: "Stående flöde", sub: "4:5 · Instagram", shape: [22, 27] },
];
const LENGTHS = [15, 30, 60, 180];
const SRC_COLOR = { Insta360: "var(--insta)", Nikon: "var(--nikon)", Mobil: "var(--mobile)", GoPro: "#6FB6F2" };

const state = {
  info: null, projects: [], pid: null, project: null, view: "import",
  filter: "all", exportProp: null, exportRes: "1080p", shown: [], themes: [], theme: null,
  lastJob: null, poll: null, autoAnalyze: false, expectJob: false,
};

/* ---------- hjälpare ---------- */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtDur = (s) => { s = Math.max(0, Math.round(s || 0)); const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, "0")}`; };
const fmtLong = (s) => { s = Math.round(s || 0); return s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`; };
const dec = (v, d = 1) => Number(v || 0).toFixed(d).replace(".", ",");
const frameUrl = (cid, t, w = 320) => `/api/p/${state.pid}/frame?clip=${encodeURIComponent(cid)}&t=${(t || 0).toFixed(1)}&w=${w}`;
const remote = () => !!(state.info && state.info.remote);
const revealLabel = () => {
  const pf = (state.info && state.info.platform) || "";
  return pf === "darwin" ? "Visa i Finder" : pf.startsWith("win") ? "Visa i Utforskaren" : "Visa i mappen";
};
const mediaUrl = (sub, file) => `/media/${state.pid}/${sub}/${encodeURIComponent(file)}`;

async function api(method, path, body) {
  const opt = { method, headers: { "X-DeHazeIQ": "1" } };
  if (body !== undefined) { opt.headers["Content-Type"] = "application/json"; opt.body = JSON.stringify(body); }
  const r = await fetch(path, opt);
  let data = null;
  try { data = await r.json(); } catch (_) { /* tomt svar */ }
  if (!r.ok) throw new Error((data && data.error) || `Fel ${r.status}`);
  return data;
}

let toastTimer = null;
function toast(msg, ok = false) {
  const t = $("#toast");
  t.textContent = msg; t.className = ok ? "toast ok" : "toast"; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, ok ? 3500 : 7000);
}
const fail = (e) => toast(e.message || String(e));

function icon(name, size = 18) {
  const p = {
    upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    download: '<path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>',
    spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    redo: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 6.1A10 10 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-3.1 3.6M6.5 7.5C4.2 9 3 12 3 12s4 6 9 6c1.5 0 2.9-.4 4.1-1"/>',
    play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    wifi: '<path d="M2 8.8a15 15 0 0 1 20 0M5 12.6a10 10 0 0 1 14 0M8.5 16.3a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r=".8" fill="currentColor"/>',
  }[name] || "";
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
}

/* ---------- data ---------- */
async function loadProjects() { state.projects = await api("GET", "/api/projects"); }

async function loadProject(pid) {
  if (state.pid !== pid) { state.lastJob = null; state.expectJob = false; state.fresh = null; state.oldOpen = false; }
  state.pid = pid;
  localStorage.setItem("tv.pid", pid);
  state.project = await api("GET", `/api/p/${pid}`);
  const saved = JSON.parse(localStorage.getItem(`tv.shown.${pid}`) || "null");
  const ids = new Set((state.project.proposals || []).map((p) => p.id));
  state.shown = (saved || []).filter((id) => ids.has(id));
  if (!state.shown.length) state.shown = (state.project.proposals || []).slice(0, 3).map((p) => p.id);
  state.themes = [];
  state.theme = null;
  handleJob(state.project.job, true);
  loadThemes();
}

async function loadThemes() {
  if (!state.pid || running()) return;
  try {
    state.themes = await api("GET", `/api/p/${state.pid}/themes`);
    if (state.view === "proposals") render();
  } catch (_) { state.themes = []; }
}

function saveShown() { localStorage.setItem(`tv.shown.${state.pid}`, JSON.stringify(state.shown)); }
const P = () => state.project;
const clips = () => (P() ? P().clips : []);
const usable = () => clips().filter((c) => !c.is360);
const analyzed = () => clips().filter((c) => c.analysis);
const isUsed = (c) => !!c.analysis && !c.is360 && !c.excluded && (c.favorite || !c.auto_excluded);
const settings = () => (P() && P().settings) || { format: "9:16", length: 30, style: "auto" };
const propById = (id) => (P().proposals || []).find((p) => p.id === id);
const job = () => (P() && P().job) || { state: "idle" };
const running = (kindPrefix) => job().state === "running" && (!kindPrefix || (job().kind || "").startsWith(kindPrefix));

/* ---------- jobb ---------- */
function handleJob(j, initial = false) {
  if (!P()) return;
  P().job = j;
  const bar = $("#jobbar");
  // ett annat jobb i projektet tog över (förhandsvisningen blev klar medan analysen fortsätter)
  if (j.state === "running" && state.lastJob && state.lastJob !== j.id && state.lastJobObj && !initial
      && !(j.active || []).includes(state.lastJob)) {
    const prev = Object.assign({}, state.lastJobObj, { state: "done" });
    state.lastJob = null;
    onJobFinished(prev);
  }
  if (j.state === "running") {
    bar.hidden = false;
    const titles = { import: "Importerar", analyze: "Analyserar material", auto: "Skapar filmer automatiskt", deep: "Djupanalys", plans: "Skapar filmförslag" };
    const kind = (j.kind || "").split(":");
    $("#jobTitle").textContent = titles[kind[0]] || (kind[1] === "preview" ? "Skapar förhandsvisning" : `Exporterar ${kind[1] || ""}`);
    $("#jobPct").textContent = `${Math.round((j.progress || 0) * 100)} %`;
    $("#jobFill").style.width = `${(j.progress || 0) * 100}%`;
    $("#jobMsg").textContent = j.message || "";
    if (!state.poll) state.poll = setInterval(pollJob, 800);
  } else {
    bar.hidden = true;
    if (state.poll) { clearInterval(state.poll); state.poll = null; }
    if (!initial && ((state.lastJob && state.lastJob === j.id) || state.expectJob)) {
      state.expectJob = false;
      state.lastJob = null;
      onJobFinished(j);
    }
  }
  if (j.state === "running") { state.lastJob = j.id; state.lastJobObj = j; }
}

async function pollJob() {
  try {
    const j = await api("GET", `/api/p/${state.pid}/status`);
    const wasRunning = running();
    handleJob(j);
    if (j.state === "running") {
      updateLiveBits(j);
      if (!wasRunning) render();
    }
  } catch (e) { /* tyst – försöker igen */ }
}

async function onJobFinished(j) {
  if (j.pid && j.pid !== state.pid) return;  // ett jobb i ett annat projekt: rör inte den här sidan
  const kind = (j.kind || "").split(":");
  await loadProject(state.pid);
  await loadProjects();
  if (j.state === "error") {
    toast(j.message || "Något gick fel");
    if (kind[0] === "auto" && analyzed().length) state.view = "analyze";
    render();
    return;
  }
  if (kind[0] === "auto") {
    const r = j.result || {};
    const ex = (r.analysis || {}).excluded || 0;
    if (r.proposals && r.proposals.length) { state.shown = r.proposals.slice(0, 3); saveShown(); state.planTab = "all"; state.fresh = new Set(r.proposals); }
    loadThemes();
    toast(`Klart! ${r.proposals ? r.proposals.length : 0} filmförslag är klara.${ex ? ` ${ex} svaga klipp valdes bort automatiskt.` : ""}`, true);
    state.view = "proposals";
  } else if (kind[0] === "import") {
    const r = j.result || {};
    let msg = `${r.added || 0} klipp importerade`;
    if (r.skipped) msg += `, ${r.skipped} fanns redan`;
    if (r.failed && r.failed.length) msg += `\nKunde inte läsa: ${r.failed.slice(0, 4).join(", ")}`;
    toast(msg, true);
    if (state.autoAnalyze && usable().some((c) => !c.analysis && c.status === "proxy")) {
      state.autoAnalyze = false;
      return startAnalyze();
    }
  } else if (kind[0] === "plans" || kind[0] === "variants") {
    state.planTab = "all";
    state.fresh = new Set(Array.isArray(j.result) ? j.result : []);
    toast(`Klart! ${((j.result || []).length) || ""} nya filmförslag.`, true);
    state.view = "proposals";
  } else if (kind[0] === "analyze") {
    toast(`Analys klar: ${(j.result || {}).analyzed || 0} klipp`, true);
  } else if (kind[0] === "render" && kind[1] !== "preview") {
    const fb = (j.result || {}).proxy_fallback || [];
    toast(`Exporten är klar: ${(j.result || {}).file || ""}${fb.length ? `\nOBS: ${fb.length} klipp saknade originalfil och togs från proxyn (lägre kvalitet): ${fb.slice(0, 3).join(", ")}. Anslut disken eller använd Hitta filen i Analys.` : ""}`, true);
  }
  render();
}

function updateLiveBits(j) {
  const fill = document.querySelector("[data-live-fill]");
  if (fill) fill.style.width = `${(j.progress || 0) * 100}%`;
  const txt = document.querySelector("[data-live-text]");
  if (txt) txt.textContent = j.message || "";
  const pct = document.querySelector("[data-live-pct]");
  if (pct) pct.textContent = `${Math.round((j.progress || 0) * 100)} %`;
}

/* ---------- åtgärder ---------- */
async function createProject(name) {
  const p = await api("POST", "/api/projects", { name });
  await loadProjects();
  await loadProject(p.id);
  state.view = "import";
  render();
}

async function choosePaths(kind) {
  try {
    const r = await api("POST", "/api/choose", { kind });
    return r.paths || [];
  } catch (e) {
    toast(`${e.message}\nKlistra in sökvägen i fältet i stället.`);
    return [];
  }
}

// Ny import = nytt projekt (namnges efter mappen) + hela flödet automatiskt
async function newImport(paths) {
  if (!paths || !paths.length) return;
  // först: vilka sorters filmer ska AI:n göra? (sedan läggs allt i kön)
  state.setup = { mode: "new", paths, plans: defaultPlans() };
  state.view = "setup";
  render();
}

async function newImportDirect(paths) {
  if (!paths || !paths.length) return;
  try {
    const p = await api("POST", "/api/import", { paths });
    state.expectJob = true;
    await loadProjects();
    await loadProject(p.id);
    state.view = "proposals";
    await pollJob();
    render();
  } catch (e) { fail(e); }
}

// Lägg till klipp i det öppna projektet (gör sedan om analys och förslag automatiskt)
async function addToProject(paths) {
  if (!paths || !paths.length) return;
  try {
    await api("POST", `/api/p/${state.pid}/import`, { paths });
    state.expectJob = true;
    state.view = "proposals";
    await pollJob();
    render();
  } catch (e) { fail(e); }
}

async function runAuto() {
  try {
    await api("POST", `/api/p/${state.pid}/auto`);
    state.expectJob = true;
    state.view = "proposals";
    await pollJob();
    render();
  } catch (e) { fail(e); }
}

/* ---------- byt namn / ta bort ---------- */
function openRename(pid) {
  const pr = state.projects.find((x) => x.id === pid);
  if (!pr) return;
  const m = $("#modal");
  m.innerHTML = `<form class="modal-card" id="renameForm" data-pid="${esc(pid)}" role="dialog" aria-modal="true" aria-labelledby="rnTitle">
    <h2 id="rnTitle" style="font-size:18px">Byt namn på projekt</h2>
    <label class="sr" for="rnName">Nytt namn</label><input class="field" id="rnName" value="${esc(pr.name)}" maxlength="80">
    <div class="row"><button class="btn" type="button" data-act="modal-close">Avbryt</button><button class="btn primary" type="submit">Spara</button></div></form>`;
  m.hidden = false;
  const inp = $("#rnName");
  inp.focus(); inp.select();
}

function openDelete(pid) {
  const pr = state.projects.find((x) => x.id === pid);
  if (!pr) return;
  const m = $("#modal");
  m.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="delTitle">
    <h2 id="delTitle" style="font-size:18px">Ta bort "${esc(pr.name)}"?</h2>
    <p class="lead">Analys, förslag, förhandsvisningar och exporter i projektet tas bort. Dina originalfilmer rörs inte.</p>
    <div class="row"><button class="btn" data-act="modal-close">Avbryt</button><button class="btn danger" data-del-confirm="${esc(pid)}">Ta bort</button></div></div>`;
  m.hidden = false;
}

async function deleteProject(pid) {
  try {
    await api("POST", `/api/p/${pid}/delete`);
    $("#modal").hidden = true;
    localStorage.removeItem(`tv.shown.${pid}`);
    await loadProjects();
    if (state.pid === pid) {
      state.pid = null; state.project = null;
      if (state.projects[0]) await loadProject(state.projects[0].id);
      state.view = "proposals";
    }
    toast("Projektet är borttaget", true);
    render();
  } catch (e) { fail(e); }
}

async function startAnalyze(redo = false) {
  try {
    await api("POST", `/api/p/${state.pid}/analyze`, { redo });
    state.expectJob = true;
    state.view = "analyze";
    await pollJob();
    render();
  } catch (e) { fail(e); }
}

async function saveSettings(patch) {
  P().settings = Object.assign({}, settings(), patch);
  render();
  try { await api("POST", `/api/p/${state.pid}/settings`, patch); } catch (e) { fail(e); }
}

const EFFECT_INFO = { transitions: "Mjuka övergångar", slowmo: "Slowmotion", zoom: "Långsam zoom", title: "Titel",
  vignette: "Vinjett", fast: "Snabbspolning", freeze: "Frysbild", punch: "Zoomryck", labels: "Textskyltar", sfx: "Ljudeffekter",
  enhance: "Bildförbättring", stabilize: "Stabilisering", grain: "Filmkorn", letterbox: "Svarta kanter", flash: "Blixt på takt", divedata: "Dykdata",
  cam360: "360-effekter", credits: "Musiktack", speech: "Undertexter från tal", voice: "Hör talet", karaoke: "Karaoke på tal", safezone: "Säker zon för appar", colormatch: "Färgmatchning" };
const effectsOn = () => Object.assign(Object.fromEntries(Object.keys(EFFECT_INFO).map((k) => [k, true])), settings().effects || {});

async function toggleEffect(key) {
  const eff = effectsOn();
  eff[key] = !eff[key];
  (P().proposals || []).forEach((p) => { if (p.renders) delete p.renders.preview; });
  return saveSettings({ effects: eff });
}

function effectList(p) {
  const on = effectsOn();
  const plan = p.effects || {};
  const shots = p.shots || [];
  const out = [];
  const trs = shots.slice(0, -1).map((s) => s.tr).filter((t) => t && t !== "cut");
  if (on.transitions && trs.length) out.push(`Övergångar ×${trs.length}`);
  else if (on.transitions && plan.transition === "fade" && !shots.some((s) => "tr" in s)) out.push("Mjuka övergångar");
  const texts = shots.filter((s) => s.text).length;
  if (on.labels && texts) out.push(`Textskyltar ×${texts}`);
  if (on.sfx && ["playful", "action"].includes(p.style) && trs.length) out.push("Ljudeffekter");
  const slow = shots.filter((s) => s.fx && s.fx.speed && s.fx.speed < 1).length;
  const fast = shots.filter((s) => s.fx && s.fx.speed > 1).length;
  const freeze = shots.filter((s) => s.fx && s.fx.freeze).length;
  const punch = shots.filter((s) => s.fx && s.fx.punch).length;
  const zoom = shots.filter((s) => s.fx && s.fx.zoom).length;
  if (on.slowmo && slow) out.push(`Slowmotion ×${slow}`);
  if (on.zoom && zoom) out.push(`Zoom ×${zoom}`);
  if (on.fast && fast) out.push(`Snabbspolning ×${fast}`);
  if (on.freeze && freeze) out.push("Frysbild");
  if (on.punch && punch) out.push("Zoomryck");
  if (on.title && plan.title) out.push("Titel");
  if (on.vignette && plan.vignette) out.push("Vinjett");
  return out;
}

async function chooseMusic() {
  let path = null;
  try {
    const r = await api("POST", "/api/choose", { kind: "music" });
    path = r.paths && r.paths[0];
  } catch (_) {
    path = window.prompt("Sökväg till musikfil (MP3, M4A, WAV …)");
  }
  if (!path) return;
  try {
    const r = await api("POST", `/api/p/${state.pid}/music`, { path });
    P().music = r.music;
    toast(`Musik: ${r.music.name} · ${dec(r.music.bpm, 0)} BPM`, true);
    render();
  } catch (e) { fail(e); }
}

async function removeMusic() {
  await api("POST", `/api/p/${state.pid}/music`, { path: null });
  P().music = null;
  render();
}

async function toggleClip(cid, field) {
  const c = clips().find((x) => x.id === cid);
  if (!c) return;
  try {
    const r = await api("POST", `/api/p/${state.pid}/clip/${cid}`, { [field]: !c[field] });
    Object.assign(c, r);
    render();
  } catch (e) { fail(e); }
}

let generating = false;
async function generate() {
  if (generating) return;
  generating = true; render();
  try {
    const s = settings();
    const r = await api("POST", `/api/p/${state.pid}/generate`, { style: s.style, format: s.format, length: s.length, theme: state.theme, variety: state.variety || "focus" });
    P().proposals = r.proposals.concat(P().proposals || []);
    state.shown = r.proposals.map((p) => p.id);
    saveShown();
    state.view = "proposals";
    state.planTab = "all";  // alla förslag, de nya överst
    state.fresh = new Set(state.shown);
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast(`${r.proposals.length} nya förslag: ${r.proposals.map((p) => p.title || p.style_label).join(", ")}`, true);
  } catch (e) { fail(e); }
  generating = false;
  render();
}

async function regenerate(id) {
  try {
    const r = await api("POST", `/api/p/${state.pid}/proposal/${id}/regenerate`);
    P().proposals.unshift(r.proposal);
    state.shown = state.shown.map((x) => (x === id ? r.proposal.id : x));
    saveShown();
    render();
  } catch (e) { fail(e); }
}

async function renderProp(id, resolution) {
  try {
    await api("POST", `/api/p/${state.pid}/proposal/${id}/render`, { resolution });
    state.expectJob = true;
    await pollJob();
    render();
  } catch (e) { fail(e); }
}

async function reveal(propId, file) {
  try { await api("POST", `/api/p/${state.pid}/proposal/${propId}/reveal`, { file }); } catch (e) { fail(e); }
}

/* ---------- topp ---------- */
function stepsModel() {
  const hasClips = clips().length > 0;
  const nAnalyzed = analyzed().length;
  const hasProps = (P() && (P().proposals || []).length) > 0;
  return [
    { id: "import", n: 1, label: "Importera", done: hasClips, enabled: true },
    { id: "analyze", n: 2, label: "Analys", done: hasClips && nAnalyzed >= usable().length && nAnalyzed > 0, enabled: hasClips },
    { id: "proposals", n: 3, label: "Förslag", done: hasProps, enabled: nAnalyzed > 0 || hasProps },
    { id: "edit", n: 4, label: "Redigera", done: false, enabled: hasProps },
    { id: "export", n: 5, label: "Exportera", done: false, enabled: hasProps },
  ];
}

function renderTop() {
  $("#crumb").textContent = P() ? `/ ${P().name}` : "";
  const ver = $("#ver");
  if (ver && state.info) ver.textContent = `v${state.info.version}`;
  $("#steps").innerHTML = stepsModel().map((s) => {
    const active = state.view === s.id;
    const cls = ["step", active ? "active" : "", !active && s.done ? "done" : ""].join(" ");
    const dot = !active && s.done ? "✓" : s.n;
    const dis = s.soon || !s.enabled ? "disabled" : "";
    const soon = s.soon ? '<span class="soon">v2</span>' : "";
    return `<button class="${cls}" data-step="${s.id}" ${dis} ${active ? 'aria-current="step"' : ""}><span class="dot">${dot}</span>${s.label}${soon}</button>`;
  }).join("");
  const info = state.info || {};
  const chip = `<span class="chip-status" title="Videokodning och motivigenkänning"><i style="background:${info.hw_encoder ? "var(--good)" : "var(--warn)"}"></i>${esc(info.encoder || "")} · ${info.clip_ai ? "AI på" : "AI saknas"}</span>`;
  $("#topActions").innerHTML = remote()
    ? `${queueButton()}<button class="btn small" data-act="music-view">${icon("music", 15)}Musik</button><button class="btn small" data-act="help" title="Hjälp och kortkommandon (?)">?<span class="hide-sm"> Hjälp</span></button><span class="chip-status"><i></i>Ansluten via wifi</span>`
    : `${chip}${queueButton()}<button class="btn small" data-act="music-view">${icon("music", 15)}Musik</button><button class="btn small" data-act="lan" title="Styr DeHazeIQ från mobil eller surfplatta">${icon("phone", 15)}Mobil</button><button class="btn small" data-act="help" title="Hjälp och kortkommandon (? eller F1)">?<span class="hide-sm"> Hjälp</span></button>`;
}

/* ---------- vy: importera ---------- */
const GENRE_SV = { ambient: "Ambient", cinematic: "Filmisk", piano: "Piano", acoustic: "Akustisk", chill: "Chill / lo-fi",
  electronic: "Elektronisk", world: "Världsmusik", funk: "Funk / soul", rock: "Rock", hiphop: "Hiphop", jazz: "Jazz" };

function statusCell(c) {
  if (c.offline && !remote()) return `<span class="row" style="gap:6px;flex-wrap:nowrap"><span class="st-bad" title="${esc(c.path || "")}">Original saknas</span><button class="btn small" data-relink="${esc(c.id)}" title="Leta upp originalfilen – övriga i samma mapp hittas automatiskt">Hitta filen</button></span>`;
  if (c.offline) return '<span class="st-bad">Original saknas</span>';
  if (c.is360) return `<span class="st-work" title="${esc(c.note || "")}">360 – exportera platt</span>`;
  if (c.status === "error") return `<span class="st-bad" title="${esc(c.error || "")}">Fel</span>`;
  if (c.status === "analyzed") return '<span class="st-ok">Analyserad</span>';
  if (c.status === "proxy") return '<span class="st-ok">Proxy klar</span>';
  return '<span class="st-wait">Väntar</span>';
}

function archivedBanner() {
  if (!P() || !P().archived) return "";
  return `<div class="archbar" role="status">${icon("folder", 16)}<span class="grow">Projektet är <b>arkiverat</b> – proxyfilerna är borttagna för att spara plats. Analysen, förslagen och exporterna finns kvar.</span>
    ${remote() ? "" : `<button class="btn small primary" data-act="unarchive">Återställ för att redigera</button>`}</div>`;
}

function viewImport() {
  const cs = clips();
  const total = cs.reduce((a, c) => a + (c.duration || 0), 0);
  const proxies = cs.filter((c) => ["proxy", "analyzed"].includes(c.status)).length;
  const s = settings();
  const unAnalyzed = usable().filter((c) => !c.analysis && c.status === "proxy").length;
  const busy = running();

  const side = `<aside class="side" aria-label="Projekt">
    <div class="eyebrow" style="padding:0 8px 8px">Projekt</div>
    ${state.projects.length > 6 ? `<input class="field" id="projSearch" type="search" placeholder="Sök projekt …" value="${esc(state.projQ || "")}" aria-label="Sök projekt" style="margin:0 0 8px">` : ""}
    ${state.projects.map((p) => `<div class="proj-row ${p.id === state.pid ? "active" : ""}" ${state.projQ && !p.name.toLowerCase().includes(state.projQ.trim().toLowerCase()) ? "hidden" : ""}>
        <button class="proj" data-proj="${esc(p.id)}"><span>${esc(p.name)}</span><small>${p.clips} klipp · ${fmtLong(p.duration)}${p.archived ? " · arkiverat" : ""}</small></button>
        <button class="icon-btn" data-rename="${esc(p.id)}" aria-label="Byt namn på ${esc(p.name)}" title="Byt namn">${icon("pen", 15)}</button>
        ${remote() ? "" : `<button class="icon-btn" data-delete="${esc(p.id)}" aria-label="Ta bort ${esc(p.name)}" title="Ta bort">${icon("trash", 15)}</button>`}
      </div>`).join("") || '<p class="muted" style="padding:0 8px">Inga projekt ännu.</p>'}
    ${remote() ? "" : `<button class="btn primary" style="margin-top:8px" data-act="new-import" ${running() ? "disabled" : ""}>${icon("folder", 16)}Ny import</button>`}
  </aside>`;

  const rows = cs.map((c) => {
    const thumbOk = ["proxy", "analyzed"].includes(c.status);
    const img = thumbOk ? `<img class="thumb" loading="lazy" alt="" src="${frameUrl(c.id, (c.duration || 0) * 0.3, 160)}">` : '<span class="thumb"></span>';
    const fmt = `${c.width}×${c.height} · ${(c.codec || "").toUpperCase()}${c.bit_depth === 10 ? " 10-bit" : ""}`;
    return `<div class="tr">${img}<span class="num" style="font-weight:500;overflow:hidden;text-overflow:ellipsis">${esc(c.name)}</span>
      <span class="src"><i style="background:${SRC_COLOR[c.source] || "var(--dim)"}"></i>${esc(c.source)}</span>
      <span class="num" style="color:var(--text-2)">${fmtDur(c.duration)}</span><span class="muted">${esc(fmt)}</span>${statusCell(c)}</div>`;
  }).join("");

  const drop = remote()
    ? `<div class="box"><h2>Importera från datorn</h2><p>Nya klipp läggs till på datorn. Här kan du välja format, längd, stil, markera favoriter, skapa förslag och exportera.</p></div>`
    : null;
  const main = `<main class="main">${archivedBanner()}
    <div class="head"><h1>Material och inställningar</h1><p class="lead">Nya klipp analyseras och filmförslagen görs om automatiskt.</p></div>
    ${drop || `<div class="drop">
      <div class="ico">${icon("upload", 26)}</div>
      <div class="drop-title">Lägg till fler klipp i projektet</div>
      <div class="muted" style="font-size:13px">MP4 · MOV · H.264 · H.265/HEVC 10-bit · Insta360 (platta exporter) · Nikon · mobil</div>
      <div class="row" style="justify-content:center">
        <button class="btn primary" data-act="add-folder" ${busy ? "disabled" : ""}>${icon("folder", 16)}Välj mapp</button>
        <button class="btn" data-act="add-files" ${busy ? "disabled" : ""}>Välj filer</button>
      </div>
      <form class="pathrow" id="pathForm"><label class="sr" for="pathInput">Sökväg till mapp eller fil</label>
        <input class="field" id="pathInput" placeholder="… eller klistra in en sökväg, t.ex. ~/Movies/Röda havet">
        <button class="btn" type="submit" ${busy ? "disabled" : ""}>Importera</button></form>
    </div>`}
    <section class="stack" aria-label="Importerade klipp">
      <div class="spread" style="align-items:baseline"><h2>${cs.length} klipp · ${fmtLong(total)}</h2><span class="muted" style="font-size:13px">Proxyfiler: ${proxies} av ${usable().length} klara</span></div>
      <div class="table-wrap"><div class="table">
        <div class="tr th"><span></span><span>Fil</span><span>Källa</span><span>Längd</span><span>Format</span><span>Status</span></div>
        ${rows || '<div class="empty">Inga klipp ännu. Välj en mapp ovan.</div>'}
      </div></div>
    </section>
  </main>`;

  const fmtCards = FORMAT_INFO.map((f) => `<button class="card-btn" data-format="${f.id}" aria-pressed="${s.format === f.id}">
      <span class="shape" style="width:${f.shape[0]}px;height:${f.shape[1]}px"></span><b>${f.name}</b><small>${f.sub}</small></button>`).join("");
  const lens = LENGTHS.map((l) => `<button data-length="${l}" aria-pressed="${Number(s.length) === l}">${l < 60 ? `${l} s` : `${l / 60} min`}</button>`).join("");
  const styleBtn = ([k, v]) => `<button class="style-btn" data-style="${k}" aria-pressed="${s.style === k}">
      <span class="sw" style="background:${v.sw || v.color}">${k === "auto" ? icon("spark") : ""}</span><span class="t"><b>${v.label}</b><small>${v.desc}</small></span></button>`;
  const styles = STYLE_GROUPS.map(([g, gl]) => {
    const items = Object.entries(STYLE_INFO).filter(([, v]) => (v.group || "story") === g);
    return g === "story" ? items.map(styleBtn).join("")
      : `<span class="flabel" style="margin-top:6px">${gl}</span>${items.map(styleBtn).join("")}`;
  }).join("");
  const m = P() && P().music;
  const musicBox = remote()
    ? `<div class="music"><span class="sw">${icon("music")}</span><span class="t"><b>${m ? esc(m.name) : "Ingen musik vald"}</b><small>${m ? `${dec(m.bpm, 0)} BPM · ${fmtDur(m.duration)}` : "Välj musik på datorn"}</small></span></div>`
    : m
    ? `<div class="music"><span class="sw">${icon("music")}</span><span class="t"><b>${esc(m.name)}</b><small>${dec(m.bpm, 0)} BPM · ${fmtDur(m.duration)}</small></span>
        <button class="btn small" data-act="music">Byt</button><button class="btn small" data-act="music-remove" aria-label="Ta bort musik">✕</button></div>`
    : `<div class="music"><span class="sw">${icon("music")}</span><span class="t"><b>AI väljer musik</b><small>Ur ditt musikbibliotek, efter stilen</small></span>
        <button class="btn small" data-act="music-view">Bibliotek</button><button class="btn small" data-act="music">Egen fil</button></div>`;

  let primary;
  if (busy) primary = `<button class="btn primary big push" disabled>Arbetar …</button>`;
  else if (unAnalyzed) primary = `<button class="btn primary big push" data-act="auto">Gör filmer automatiskt</button>`;
  else if (analyzed().length) primary = `<div class="stack push" style="gap:8px"><button class="btn primary big" data-act="generate" ${generating ? "disabled" : ""}>${generating ? "Skapar …" : "Skapa nya filmförslag"}</button>
    <button class="btn big" data-pickmode title="Du väljer klippen – AI:n redigerar och klipper ihop dem">${svgi(ICO.check, 16)}Välj klipp själv</button></div>`;
  else primary = `<button class="btn primary big push" disabled>Importera klipp först</button>`;

  const panel = `<aside class="panel" aria-label="Filminställningar">
    ${clips().length && (state.templates || []).length ? templatesBar("project") : ""}
    <div class="stack"><h2>Vad ska filmen användas till?</h2><div class="fmt-grid">${fmtCards}</div></div>
    <div class="stack"><h2>Längd</h2><div class="seg" role="group" aria-label="Längd" style="grid-template-columns:repeat(4,minmax(0,1fr))">${lens}</div></div>
    <div class="stack"><h2>Stil</h2>${styles}</div>
    <div class="stack"><h2>Musik</h2>${musicBox}</div>
    ${primary}
    ${clips().length && !(state.templates || []).length ? templatesBar("project") : ""}
  </aside>`;
  return side + main + panel;
}

/* ---------- vy: analys ---------- */
function meter(v) {
  const c = v > 0.75 ? "var(--good)" : v > 0.5 ? "var(--warn)" : "var(--bad)";
  return `<span class="meter"><i style="width:${Math.round(v * 100)}%;background:${c}"></i></span>`;
}

async function loadVlm() {
  try {
    const prev = state.vlm || {};
    state.vlm = await api("GET", "/api/vlm");
    const dl = state.vlm.download || {};
    const wdl = (state.vlm.whisper || {}).download || {};
    if (dl.state === "running" || wdl.state === "running") {
      if (!state.vlmPoll) state.vlmPoll = setInterval(loadVlm, 1500);
    } else if (state.vlmPoll) {
      clearInterval(state.vlmPoll); state.vlmPoll = null;
    }
    const was = (prev.download || {}).state, wwas = ((prev.whisper || {}).download || {}).state;
    if (was === "running" && dl.state === "done") toast("Djupanalysen är klar att använda. Den körs automatiskt efter varje analys.", true);
    if (was === "running" && dl.state === "error") toast(`Nedladdningen avbröts: ${dl.message}. Försök igen – den fortsätter där den slutade.`);
    if (wwas === "running" && wdl.state === "done") toast("Tal till text är klart. Tryck ”Lyssna efter tal” eller kör analysen – det sker sedan automatiskt.", true);
    if (wwas === "running" && wdl.state === "error") toast(`Nedladdningen av Whisper avbröts: ${wdl.message}`);
    const el = $("#vlmCard");
    if (el) el.outerHTML = deepCard();
  } catch (e) { /* ingen AI-info */ }
}

function modelPicker(v) {
  const list = (v.models || []).map((m) => `<button class="btn" data-vlm-model="${m.id}" ${m.fits ? "" : "disabled"} aria-pressed="${!!m.current}"
      title="${m.fits ? "" : `Kräver minst ${m.need} GB minne`}">
      <b>${esc(m.name)}${m.current ? " · vald" : ""}</b><span class="muted num">${m.installed ? "Nedladdad" : `${m.size_gb} GB`}</span>
      <small>${esc(m.about)}${m.fits ? "" : ` Kräver ${m.need} GB.`}</small></button>`).join("");
  return `<div class="modelpick">${list}</div>`;
}

function speechCard() {
  const w = (state.vlm || {}).whisper;
  if (!w || !w.available || (state.info && state.info.remote)) return "";
  const dl = w.download || {};
  const withAudio = clips().filter((c) => c.has_audio && !c.is360 && !c.is_photo);
  const heard = withAudio.filter((c) => c.speech);
  const talk = heard.filter((c) => c.speech.segments && c.speech.segments.length);
  let body, btn = "";
  if (dl.state === "running") {
    body = esc(dl.message || "Laddar ner …");
    btn = `<div class="bar" style="width:160px"><i style="width:${Math.round((dl.progress || 0) * 100)}%"></i></div>`;
  } else if (!w.ready) {
    body = `Whisper lyssnar på klippen och skriver ner det som sägs – helt på datorn, utan internet. Ger automatiska undertexter, och vloggar och dokumentärer väljer gärna klipp där någon pratar. ${w.model.id !== "turbo" ? "På den här datorn används en mindre, snabbare modell." : ""}`;
    btn = `<button class="btn primary" data-act="whisper-download">Ladda ner ${esc(w.model.name)} (${String(w.model.size_gb).replace(".", ",")} GB)</button>`;
  } else {
    body = heard.length ? `Tal hittat i ${talk.length} av ${withAudio.length} klipp med ljud. Undertexter läggs in automatiskt (kan stängas av under Effekter).`
      : `${esc(w.model.name)} är redo. Lyssnar automatiskt efter varje analys.`;
    btn = `<button class="btn" data-act="speech" ${running() || !withAudio.length ? "disabled" : ""}>${heard.length ? "Lyssna igen" : "Lyssna efter tal"}</button>`;
  }
  const langs = Object.entries(w.langs || {}).map(([k, l]) => `<button class="chip" data-wlang="${k}" aria-pressed="${w.lang === k}">${l}</button>`).join("");
  const models = (w.models || []).map((m) => `<button class="chip" data-wmodel="${m.id}" aria-pressed="${!!m.current}" title="${esc(m.about)}">${esc(m.name.replace("Whisper ", ""))}${m.recommended ? " ★" : ""}${m.installed ? "" : ` · ${String(m.size_gb).replace(".", ",")} GB`}</button>`).join("");
  const lines = talk.slice(0, 4).map((c) => `<div><b style="font-weight:500">${esc(c.name)}</b>: ${c.speech.segments.slice(0, 2).map((g) => `<span class="t">${fmtDur(g.start)}</span>${esc(g.text)}`).join(" ")}</div>`).join("");
  return `<section class="box">
    <div class="row" style="align-items:center;gap:14px"><div class="stack grow" style="gap:4px"><b>${icon("mic", 15)} Tal till text · ${esc(w.model.name)}</b>
      <span class="muted" style="font-size:13px">${body}</span></div>${btn}</div>
    <div class="row" style="gap:10px;flex-wrap:wrap;font-size:12px;align-items:center"><span class="muted">Språk</span><div class="chips">${langs}</div>
      <span class="muted">Modell</span><div class="chips">${models}</div></div>
    ${lines ? `<div class="transcript">${lines}</div>` : ""}</section>`;
}

function deepCard() {
  const v = state.vlm;
  if (!v || (state.info && state.info.remote)) return '<div id="vlmCard"></div>';
  let deep = "";
  if (v.supported) {
    const dl = v.download || {};
    const described = clips().filter((c) => c.vlm && c.vlm.frames).length;
    const stale = clips().filter((c) => c.vlm && c.vlm.frames && c.vlm.model && c.vlm.model !== v.model).length;
    const usable = clips().filter((c) => c.analysis && !c.excluded && !c.auto_excluded).length;
    let body, btn = "";
    if (dl.state === "running") {
      body = `${esc(dl.message || "Laddar ner …")}`;
      btn = `<div class="bar" style="width:160px"><i style="width:${Math.round((dl.progress || 0) * 100)}%"></i></div>`;
    } else if (!v.ready) {
      body = `AI:n tittar på klippen och beskriver vad som händer: vilket djur, vad det gör, hur roligt och vackert det är. Ger bättre urval, dramaturgi och berättartext. Körs lokalt på din ${v.ram_gb} GB-dator.`;
      btn = `<button class="btn primary" data-act="vlm-download">Ladda ner ${esc(v.model)} (${v.size_gb} GB)</button>`;
    } else {
      body = stale ? `Du har bytt till ${esc(v.model)}. ${stale} klipp är beskrivna med en annan modell – kör djupanalysen igen för att använda den nya.`
        : described ? `${described} av ${usable} klipp är beskrivna med ${esc(v.model)}. Körs automatiskt efter varje analys.`
        : `${esc(v.model)} är redo. Körs automatiskt efter varje analys.`;
      btn = `<button class="btn ${stale ? "primary" : ""}" data-act="deep" ${running() ? "disabled" : ""}>${described ? "Beskriv igen" : "Kör djupanalys"}</button>`;
    }
    deep = `<section class="box">
      <div class="row" style="align-items:center;gap:14px"><div class="stack grow" style="gap:4px"><b>Djupanalys · ${esc(v.model || "")}</b>
        <span class="muted" style="font-size:13px">${body}</span></div>${btn}
        <button class="btn small" data-act="vlm-pick" aria-expanded="${!!state.vlmPick}">Välj AI-modell</button></div>
      ${state.vlmPick ? modelPicker(v) : ""}</section>`;
  }
  return `<div id="vlmCard" class="stack" style="gap:14px">${deep}${speechCard()}</div>`;
}

function outdatedBanner() {
  if (!(state.info && state.info.clip_ai) || running()) return "";
  const want = state.info.analysis_version || 2;
  const n = clips().filter((c) => c.analysis && c.analysis.ai !== false && (c.analysis.v || 1) < want).length;
  if (!n) return "";
  return `<section class="box" style="flex-direction:row;align-items:center;gap:14px;border-color:var(--accent)">
    <div class="stack grow" style="gap:4px"><b>Ny AI: hittar djuret i bilden och känner igen arten</b>
      <span class="muted" style="font-size:13px">${n} klipp är analyserade med den äldre versionen. Uppdatera för bättre centrering och renare berättelser (några minuter).</span></div>
    <button class="btn primary" data-act="update-analysis">Uppdatera analysen</button></section>`;
}

function viewAnalyze() {
  const all = usable();
  const done = analyzed();
  const busy = running("analyze");
  const j = job();
  const tagCounts = {};
  done.forEach((c) => (c.analysis.tags || []).forEach((t) => { tagCounts[t] = (tagCounts[t] || 0) + 1; }));
  const tagList = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]);
  const maxTag = tagList.length ? tagList[0][1] : 1;
  const favs = done.filter((c) => c.favorite).length;

  const used = done.filter(isUsed);
  const dropped = done.filter((c) => !isUsed(c));
  if (!["used", "dropped", "fav", "all"].includes(state.filter) && !state.filter.startsWith("tag:")) state.filter = "used";
  let list = used;
  if (state.filter === "all") list = done;
  else if (state.filter === "dropped") list = dropped;
  else if (state.filter === "fav") list = done.filter((c) => c.favorite);
  else if (state.filter.startsWith("tag:")) list = done.filter((c) => (c.analysis.tags || []).includes(state.filter.slice(4)));
  list = [...list].sort((a, b) => b.analysis.score - a.analysis.score);
  const sr = state.search && state.search.pid === state.pid ? state.search : null;

  const chip = (id, label) => `<button class="chip" data-filter="${esc(id)}" aria-pressed="${state.filter === id}">${esc(label)}</button>`;
  const chips = [chip("used", `I filmerna ${used.length}`), chip("dropped", `Bortvalda ${dropped.length}`),
    chip("fav", `Favoriter ${favs}`), ...tagList.slice(0, 6).map(([t]) => chip(`tag:${t}`, t)), chip("all", `Alla ${done.length}`)].join("");

  const cards = list.map((c) => {
    const a = c.analysis;
    const mid = (a.best[0] + a.best[1]) / 2;
    const left = (a.best[0] / (c.duration || 1)) * 100;
    const width = Math.max(3, ((a.best[1] - a.best[0]) / (c.duration || 1)) * 100);
    const score = Math.round(a.score * 100);
    const inUse = isUsed(c);
    const why = c.excluded ? ["Bortvald av dig"] : (!c.favorite && c.reasons && c.reasons.length ? c.reasons : []);
    const picked = (state.anSel || []).includes(c.id);
    return `<article class="ccard ${inUse ? "" : "off"} ${picked ? "picked" : ""}" data-cid="${c.id}" tabindex="0">
      <div class="img" data-cprev="${c.id}" title="Klicka för att spela klippet – dra musen över bilden för att spola"><img loading="lazy" alt="" src="${frameUrl(c.id, mid, 480)}" data-mid="${mid.toFixed(2)}">
        <span class="cplay" ${state.pick ? `data-cpplay="${c.id}" role="button" aria-label="Spela klippet" title="Spela klippet"` : 'aria-hidden="true"'}>${icon("play", 18)}</span>
        <button class="ccsel" data-csel="${c.id}" aria-pressed="${picked}" aria-label="Markera klippet" title="Markera (Skift-klick markerar flera i rad)">${picked ? svgi(ICO.check, 14) : ""}</button>
        <span class="badge" style="left:10px;top:10px">${esc(c.source)}</span>
        <span class="score num ${score >= 70 ? "hi" : "lo"}">${score}</span>
        <span class="badge num" style="right:10px;bottom:10px;font-weight:500">${fmtDur(c.duration)}</span></div>
      <div class="body">
        <div class="stack" style="gap:6px"><div class="spread" style="font-size:12px;color:var(--muted)"><span title="${esc(c.name)}">Bästa sekvens</span><span class="num" style="color:var(--text-2)">${fmtDur(a.best[0])}–${fmtDur(a.best[1])}</span></div>
          <div class="best"><span style="left:${left}%;width:${width}%"></span></div></div>
        ${why.length ? `<div class="tags">${why.map((r) => `<span class="tag bad">${esc(r)}</span>`).join("")}</div>` : ""}
        <div class="tags">${(a.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}<span class="tag">${esc(a.movement)}</span></div>
        <div class="meters"><span>Skärpa${meter(a.sharpness)}</span><span>Exponering${meter(a.exposure)}</span><span>Stabilitet${meter(a.stability)}</span></div>
        <div class="card-actions">
          <button class="toggle fav" data-fav="${c.id}" aria-pressed="${!!c.favorite}">${icon("star", 14)}${c.favorite ? "Favorit" : (c.auto_excluded ? "Ta med ändå" : "Måste med")}</button>
          <button class="toggle ex" data-ex="${c.id}" aria-pressed="${!!c.excluded}">${icon("eyeoff", 14)}${c.excluded ? "Bortvald" : "Välj bort"}</button>
        </div>
        <label class="row" style="gap:8px;font-size:12px;color:var(--muted)">Del av dyket
          <select class="selfield" data-phase="${c.id}" style="width:auto;height:30px;font-size:12px;padding:0 8px">${[["", "AI avgör"], ["start", "Början (båt, nedstigning)"], ["mid", "Under dyket"], ["end", "Slutet (boj, uppstigning)"]].map(([v, l]) => `<option value="${v}" ${(c.phase_manual || "") === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      </div></article>`;
  }).join("");

  const prog = busy
    ? `<div class="progress"><div class="spread" style="font-size:13px"><b data-live-text>${esc(j.message || "")}</b><span class="muted num" data-live-pct>${Math.round((j.progress || 0) * 100)} %</span></div><div class="bar"><div data-live-fill style="width:${(j.progress || 0) * 100}%"></div></div></div>`
    : `<div class="progress"><div class="spread" style="font-size:13px"><b>${used.length} av ${done.length} klipp används</b></div><div class="bar"><div style="width:${done.length ? (used.length / done.length) * 100 : 0}%"></div></div></div>`;

  const main = `<main class="main">
    ${outdatedBanner()}
    <div class="spread"><div class="head"><h1>${busy ? "AI analyserar materialet" : "Analysresultat"}</h1>
      <p class="lead">Bara skarpa, stabila och välexponerade klipp används. Svaga klipp väljs bort automatiskt – du behöver inte gå igenom dem.</p></div>${prog}</div>
    ${searchBar(sr)}
    ${sr ? searchResults(sr) : `<div class="spread" style="gap:10px;flex-wrap:wrap"><div class="chips" role="group" aria-label="Filtrera">${chips}</div>${analysisTools(list)}</div>
    <div class="grid ${state.anCompact ? "compact" : ""} ${state.pick ? "picking" : ""}">${cards || '<div class="empty">Inga klipp i det här urvalet ännu.</div>'}</div>${analysisBulkBar()}`}
    ${deepCard()}
    ${diveCard()}
  </main>`;

  const found = tagList.slice(0, 8).map(([t, n]) => `<div class="found"><div class="spread" style="font-size:13px"><span>${esc(t)}</span><span class="muted num">${n} klipp</span></div><span class="meter"><i style="width:${(n / maxTag) * 100}%;background:var(--accent)"></i></span></div>`).join("");
  const info = state.info || {};
  const panel = `<aside class="panel" aria-label="Sammanfattning">
    <section class="stack" style="gap:14px"><h2>Hittat i materialet</h2>${found || '<p class="muted" style="margin:0">Visas när analysen är klar.</p>'}</section>
    <section class="box"><h2 style="font-size:14px">AI-bedömning</h2><p>${info.clip_ai
      ? "AI:n känner igen motiv, bedömer hur sevärd och snygg varje bild är och väljer bara höjdpunkterna. Tomt vatten, sand och ofokuserade bilder sorteras bort."
      : "AI-modellen saknas – urvalet görs med enklare bildanalys."}</p></section>
    <section class="box"><h2 style="font-size:14px">Automatiskt urval</h2><p>${dropped.length ? `${dropped.length} klipp valdes bort (suddiga, skakiga, felexponerade eller klart svagare). Även i godkända klipp används bara de delar som är skarpa hela vägen.` : "Alla klipp klarade kvalitetskraven. Bara de skarpaste delarna används."}</p></section>
    <section class="box"><h2 style="font-size:14px">Favoriter</h2><p>${favs ? `${favs} ${favs === 1 ? "klipp är markerat" : "klipp är markerade"} som "måste med". AI bygger filmen runt dem.` : 'Valfritt: markera klipp med "Måste med" för att alltid få med dem.'}</p></section>
    <div class="stack push">
      <button class="btn small" data-act="diagnostics" title="Sparar en liten rapport med analysvärden och en bild per klipp (inga filmer)">Exportera analysrapport</button>
      <button class="btn" data-act="reanalyze" ${running() ? "disabled" : ""}>Analysera om allt</button>
      <button class="btn primary big" data-act="generate" ${running() || !done.length || generating ? "disabled" : ""}>${generating ? "Skapar …" : "Skapa 3 filmförslag"}</button>
      <button class="btn big" data-pickmode ${!done.length ? "disabled" : ""} title="Du väljer klippen – AI:n redigerar och klipper ihop dem">${svgi(ICO.check, 16)}Välj klipp själv</button>
    </div>
  </aside>`;
  return pickBanner() + main + panel;
}

function varietyToggle(key = "variety") {
  const v = (key === "variety" ? state.variety : (state.setup || {}).variety) || (key === "variety" ? "focus" : "");
  const opts = key === "variety" ? [] : [["", "AI avgör per filmtyp"]];
  return `<div class="chips" role="radiogroup">${opts.concat([["focus", "Olika filmer – olika fokus"], ["variants", "Varianter av samma film"]]).map(([k, l]) =>
    `<button class="chip" data-variety="${k}" data-vkey="${key}" aria-pressed="${v === k}" title="${k === "focus" ? "Varje förslag handlar om något eget: ett djur, detaljerna, ett dyk, rörelse …" : k === "variants" ? "Samma berättelse och i stort sett samma klipp – olika stil, tempo, färg och musik" : ""}">${l}</button>`).join("")}</div>`;
}

/* ---------- sök i materialet och beskriv filmen med egna ord ---------- */
function searchBar(sr) {
  if (!(state.info && state.info.search)) return "";
  return `<div class="searchbar" role="search"><span class="sico">${icon("search", 17)}</span>
    <input class="field" id="searchQ" type="search" enterkeyhint="search" value="${esc(sr ? sr.query : "")}" placeholder="Sök i materialet med egna ord: bläckfisk, dykare med lampa, solnedgång, båtdäck …" aria-label="Sök i materialet">
    <button class="btn" data-act="search">Sök</button>${sr ? '<button class="btn" data-act="search-clear">Visa alla klipp</button>' : ""}</div>`;
}

function searchResults(sr) {
  if (sr.loading) return '<div class="empty">Söker …</div>';
  const hits = sr.hits || [];
  const spoken = sr.spoken || [];
  const said = spoken.length ? `<p class="lead" style="margin:4px 0 0">Sägs i ${spoken.length} klipp</p>
    <div class="grid">${spoken.map((h) => `<article class="ccard">
      <div class="img"><img loading="lazy" alt="" src="${frameUrl(h.clip_id, h.t, 480)}">
        <span class="badge num" style="right:10px;bottom:10px;font-weight:500">${fmtDur(h.t)}</span></div>
      <div class="body"><span style="font-size:13px" title="${esc(h.name)}">${esc(h.name)}</span>
        <div class="said">${icon("mic", 13)}”${esc(h.said)}”</div>
        <div class="card-actions"><button class="toggle fav" data-fav="${h.clip_id}" aria-pressed="${!!(clips().find((c) => c.id === h.clip_id) || {}).favorite}">${icon("star", 14)}Måste med</button></div></div></article>`).join("")}</div>` : "";
  if (!hits.length && !spoken.length) return '<div class="empty">Inga träffar. Prova andra ord, till exempel det du ser i bilden eller något som sägs.</div>';
  if (!hits.length) return said;
  const strong = hits.filter((h) => h.strong).length;
  const cards = hits.map((h) => `<article class="ccard ${h.strong ? "" : "off"}">
      <div class="img"><img loading="lazy" alt="" src="${frameUrl(h.clip_id, h.t, 480)}">
        ${h.photo ? '<span class="badge" style="left:10px;top:10px">Foto</span>' : ""}
        <span class="score num ${h.strong ? "hi" : "lo"}" title="Hur väl bilden matchar sökningen">${Math.round(h.match * 100)}</span>
        ${h.photo ? "" : `<span class="badge num" style="right:10px;bottom:10px;font-weight:500">${fmtDur(h.t)}</span>`}</div>
      <div class="body"><span style="font-size:13px" title="${esc(h.name)}">${esc(h.name)}</span>
        ${h.weak ? '<div class="tags"><span class="tag bad">Bortvald av kvalitetskontrollen</span></div>' : ""}
        <div class="card-actions"><button class="toggle fav" data-fav="${h.clip_id}" aria-pressed="${!!(clips().find((c) => c.id === h.clip_id) || {}).favorite}">${icon("star", 14)}Måste med</button></div></div></article>`).join("");
  return `<div class="spread"><p class="lead" style="margin:0">${strong} tydliga träffar för ”${esc(sr.query)}”</p>
      <button class="btn primary" data-act="search-film" ${running() ? "disabled" : ""}>${icon("film", 16)}Gör film av träffarna</button></div>
    ${said}<div class="grid">${cards}</div>`;
}

async function runSearch() {
  const q = ($("#searchQ") || {}).value || "";
  if (!q.trim()) return;
  state.search = { pid: state.pid, query: q.trim(), loading: true };
  render();
  try {
    const r = await api("GET", `/api/p/${state.pid}/search?q=${encodeURIComponent(q.trim())}`);
    state.search = Object.assign(r, { pid: state.pid });
  } catch (e) { state.search = null; fail(e); }
  render();
}

function promptBar() {
  const pr = state.prompt || {};
  const ex = ["gör en snygg film om bakom kulisserna", "reklamfilm för TikTok, 15 s, tre varianter", "musikvideo med glitch", "trailer om bläckfisken för YouTube"];
  return `<section class="promptbar" aria-label="Beskriv filmen">
    <label class="flabel" for="promptText">${icon("spark", 15)} Beskriv filmen du vill ha</label>
    <div class="row" style="flex-wrap:nowrap"><input class="field" id="promptText" enterkeyhint="go" value="${esc(pr.text || "")}" placeholder="T.ex. ${esc(ex[(state.pid || "").length % ex.length])}">
      <button class="btn primary" data-act="prompt-parse" ${pr.busy ? "disabled" : ""}>${pr.busy ? "Tolkar …" : "Tolka"}</button></div>
    ${pr.res ? `<div class="promptres"><span><b>Så här tolkade jag det:</b> ${esc(pr.res.explain)}</span>
      <span class="grow"></span><button class="btn small" data-act="prompt-clear">Avbryt</button>
      <button class="btn small primary" data-act="prompt-run">Skapa förslagen</button></div>` : ""}
  </section>`;
}

async function parsePrompt() {
  const text = ($("#promptText") || {}).value || "";
  if (!text.trim()) return;
  state.prompt = { text, busy: true };
  render();
  try {
    const r = await api("POST", "/api/prompt", { text });
    state.prompt = { text, res: r };
  } catch (e) { state.prompt = { text }; fail(e); }
  render();
}

async function runPlan(plan) {
  try {
    await api("POST", `/api/p/${state.pid}/plans`, { plans: [plan], run: true, previews: true });
    state.expectJob = true;
    state.planTab = plan.type;
    state.prompt = null;
    state.search = null;
    state.setup = null;
    state.view = "proposals";
    toast("Lagt i kön. Förslagen dyker upp här.", true);
    loadQueue();
    render();
    await pollJob();
  } catch (e) { fail(e); }
}

/* ---------- vy: förslag ---------- */
function phoneSize(fmt, big = true) {
  const k = big ? 1 : 0.6;
  const map = { "9:16": [148, 263], "4:5": [180, 225], "1:1": [190, 190], "16:9": [260, 146] };
  const [w, h] = map[fmt] || map["9:16"];
  return [Math.round(w * k), Math.round(h * k)];
}

function propCard(p, idx) {
  const si = STYLE_INFO[p.style] || {};
  const [w, h] = phoneSize(p.format);
  const prev = p.renders && p.renders.preview;
  const busyHere = running(`render:preview:${p.id}`);
  const j = job();
  const shots = p.shots || [];
  const poster = shots.length ? frameUrl(shots[0].clip_id, shots[0].src_start + shots[0].duration / 2, 480) : "";
  let phone;
  if (prev) {
    phone = `<video controls playsinline preload="metadata" poster="${poster}" src="${mediaUrl("renders", prev)}?v=${p.renders.v || 0}"></video>`;
  } else {
    const fr = shots.slice(0, 4).map((s) => `<img alt="" loading="lazy" src="${frameUrl(s.clip_id, s.src_start + s.duration / 2, 320)}">`).join("");
    phone = `<div class="frames">${fr}</div>`;
    phone += busyHere
      ? `<div class="busy"><div class="spinner"></div><span data-live-text>${esc(j.message || "Renderar …")}</span><span class="num" data-live-pct>${Math.round((j.progress || 0) * 100)} %</span></div>`
      : `<button class="play" data-preview="${p.id}" aria-label="Skapa och spela förhandsvisning">${icon("play", 20)}</button>`;
  }
  const strip = shots.map((s) => `<img alt="" loading="lazy" style="flex:${s.duration} 1 0" src="${frameUrl(s.clip_id, s.src_start + s.duration / 2, 120)}">`).join("");
  const wide = p.format === "16:9";
  const delAsk = state.delAsk === p.id;
  return `<article class="pcard ${idx === 0 ? "sel" : ""} ${p.favorite ? "fav" : ""}">
    <div class="pcard-tools">
      <button class="btn small icon cmpbtn" data-cmp="${p.id}" aria-pressed="${(state.cmp || []).includes(p.id)}" title="Jämför med ett annat förslag" aria-label="Jämför">${svgi('<rect x="3" y="4" width="8" height="16" rx="1.5"/><rect x="13" y="4" width="8" height="16" rx="1.5"/>', 15)}</button>
      <button class="btn small favbtn" data-propfav="${p.id}" aria-pressed="${!!p.favorite}" title="${p.favorite ? "Ta bort från favoriter" : "Markera som favorit"}">${icon("star", 15)}${p.favorite ? "Favorit" : ""}</button>
      ${remote() ? "" : `<button class="btn small ${delAsk ? "danger" : "icon"}" data-propdel="${p.id}" aria-label="Ta bort förslaget" title="Ta bort förslaget">${icon("trash", 15)}${delAsk ? "Ta bort?" : ""}</button>`}
    </div>
    <div class="top" style="${wide ? "flex-direction:column" : ""}">
      <div class="phone" style="width:${w}px;height:${h}px">${phone}</div>
      <div class="info">
        <div class="stack" style="gap:4px"><span class="plabel" style="color:${si.color || "var(--accent)"}">Förslag ${"ABCDEFGHIJ"[idx] || ""} · ${esc(p.style_label)}${state.fresh && state.fresh.has(p.id) ? ' <span class="newtag">Ny</span>' : ""}</span>
          <h2 class="pname">${esc(p.title || p.style_label)}</h2><p class="pdesc">${esc(p.story || si.long || "")}</p>
          ${p.short ? `<p class="pdesc" style="color:var(--warn)">Kortare än önskat – det fanns bara ${fmtDur(p.length)} skarpt material.</p>` : ""}
          ${isPromo(p) && !(p.promo && (p.promo.hook || p.promo.cta || (p.promo.points || []).length)) ? `<p class="pdesc hint">${p.style === "trailer" ? "Lägg gärna till textskyltar" : "Lägg till dina reklamtexter och logga"} under <a href="#" data-edtext="${p.id}">Redigera › Text</a>. Filmen fungerar även utan.</p>` : ""}
          ${p.style === "mv_lyrics" && !((p.lyrics || {}).lines || []).length ? `<p class="pdesc hint">Skriv in sångtexten under <a href="#" data-edtext="${p.id}">Redigera › Text</a>.</p>` : ""}
          ${/^mv_|^musicvideo/.test(p.style) && !p.music_name ? `<p class="pdesc" style="color:var(--warn)">Ingen musik vald – lägg till en låt så klipps filmen i takt.</p>` : ""}
          ${p.prompt ? `<p class="pdesc muted">Din beskrivning: ”${esc(p.prompt)}”</p>` : ""}</div>
        <dl class="stats">
          <div><dt>Klipp</dt><dd class="num">${p.n_shots}</dd></div>
          <div><dt>Snittlängd</dt><dd class="num">${dec(p.avg_shot)} s</dd></div>
          <div><dt>Längd</dt><dd class="num">${fmtDur(p.length)}</dd></div>
          <div><dt>Musik</dt><dd>${p.music_name ? `${esc(p.music_name)} · ${dec(p.bpm, 0)} BPM${GENRE_SV[p.music_genre] ? ` · ${GENRE_SV[p.music_genre]}` : ""}${p.music_auto ? " · vald av AI" : ""}` : "Originalljud"}${p.music_license && p.music_license.kind === "private" && isPromo(p) ? '<br><span style="color:var(--warn)">Licensen gäller bara privat bruk</span>' : ""}</dd></div>
          <div style="grid-column:1/-1"><dt>Effekter</dt><dd>${esc(effectList(p).join(" · ") || (p.effects ? "Raka klipp" : "–"))}</dd></div>
        </dl>
      </div>
    </div>
    <div class="bottom">
      <div class="stack" style="gap:6px"><div class="strip">${strip}</div>
        <div class="strip-legend"><span>Intro</span><span>Uppbyggnad</span><span>Höjdpunkt</span><span>Avslut</span></div></div>
      ${platformSelect(p)}
      <div class="row pactions">
        ${prev ? `<button class="btn primary" style="flex:1 1 auto" data-edit="${p.id}">Redigera</button><button class="btn export" data-qexport="${p.id}">${icon("download", 15)}Exportera</button>`
               : `<button class="btn primary" style="flex:1 1 auto" data-preview="${p.id}" ${busyHere ? "disabled" : ""}>Förhandsvisa</button>
                  <button class="btn" data-edit="${p.id}">Redigera</button><button class="btn export" data-qexport="${p.id}">${icon("download", 15)}Exportera</button>`}
        <button class="btn icon" data-regen="${p.id}" aria-label="Generera om detta förslag" title="Generera om">${icon("redo", 17)}</button>
      </div>
      <button class="btn small" data-variants="${p.id}" title="Samma berättelse och i stort sett samma klipp – andra stilar, tempo och färger">${icon("layers", 14)}Fler varianter av den här filmen</button>
    </div>
  </article>`;
}

function autoProgress() {
  const j = job();
  const pct = Math.round((j.progress || 0) * 100);
  const stage = (j.message || "").match(/^(\d)\/4/);
  const n = stage ? Number(stage[1]) : 1;
  const steps = ["Läser in", "Analyserar och väljer bort svaga klipp", "Skapar filmförslag", "Gör förhandsvisningar"];
  return `<section class="auto-hero">
    <div class="spinner" style="width:34px;height:34px"></div>
    <h1>DeHazeIQ gör dina filmer</h1>
    <p class="lead">Du behöver inte göra något – förslagen dyker upp här när de är klara.</p>
    <ol class="auto-steps">${steps.map((t, i) => `<li class="${i + 1 < n ? "done" : i + 1 === n ? "now" : ""}"><span>${i + 1 < n ? "✓" : i + 1}</span>${t}</li>`).join("")}</ol>
    <div class="progress" style="width:min(520px,100%)"><div class="spread" style="font-size:13px"><span class="muted" data-live-text>${esc(j.message || "")}</span><span class="num muted" data-live-pct>${pct} %</span></div>
      <div class="bar"><div data-live-fill style="width:${pct}%"></div></div></div>
  </section>`;
}

function viewProposals() {
  if (running("auto")) return `<main class="main wide">${autoProgress()}</main>`;
  const s = settings();
  const props = P().proposals || [];
  const planList = planProposals();
  const nFav = props.filter((p) => p.favorite).length;
  if (!nFav) state.favOnly = false;
  const shown = state.favOnly ? props.filter((p) => p.favorite) : (planList || props);
  const favBar = nFav ? `<div class="chips"><button class="chip" data-favonly="1" aria-pressed="${!!state.favOnly}">${icon("star", 13)} Bara favoriter · ${nFav}</button></div>` : "";
  const favs = clips().filter((c) => c.favorite).length;
  const fmt = FORMAT_INFO.find((f) => f.id === s.format);
  const styleSel = STYLE_GROUPS.map(([g, gl]) => {
    const items = Object.entries(STYLE_INFO).filter(([, v]) => (v.group || "story") === g);
    return `<div class="stylegroup"><span class="muted">${gl}</span><div class="chips">${items.map(([k, v]) => `<button class="chip" data-style="${k}" aria-pressed="${s.style === k}" title="${esc(v.desc || "")}">${v.label}</button>`).join("")}</div></div>`;
  }).join("");
  const on = effectsOn();
  const fxSel = Object.entries(EFFECT_INFO).map(([k, l]) => `<button class="chip" data-effect="${k}" aria-pressed="${!!on[k]}">${l}</button>`).join("");
  const themeSel = [`<button class="chip" data-theme="" aria-pressed="${!state.theme}">AI väljer berättelser</button>`]
    .concat((state.themes || []).map((t) => `<button class="chip" data-theme="${esc(t.id)}" aria-pressed="${state.theme === t.id}">${esc(t.title)}<span class="muted"> · ${t.clips} klipp</span></button>`)).join("");
  return `<main class="main wide">${archivedBanner()}
    ${outdatedBanner()}
    <div class="spread">
      <div class="head"><h1>${shown.length ? "Filmförslag" : "Inga förslag ännu"}</h1>
        <p class="lead">${esc(fmt ? fmt.name : s.format)} · ${fmtLong(s.length)} · samma material, olika urval, tempo och rytm.</p></div>
      <div class="row">
        ${favs ? `<span class="chip-status" style="height:40px;padding:0 14px;border-radius:10px;background:var(--panel-2);border:1px solid var(--line)">${icon("star", 15)} ${favs === 1 ? "1 favoritklipp är låst" : `${favs} favoritklipp är låsta`}</span>` : ""}
        ${props.length && !remote() ? `<button class="btn" data-act="clear-ask" title="Ta bort alla förslag och börja om">${icon("trash", 15)}Börja om</button>` : ""}
        <button class="btn" data-propcompact aria-pressed="${!!state.propCompact}" title="Visa förslagen som en kompakt lista">${state.propCompact ? "Stora kort" : "Kompakt lista"}</button>
        ${(P().proposals || []).some((x) => x.favorite) ? `<button class="btn" data-favexport title="Exportera alla förslag du stjärnmärkt">${icon("star", 15)}Exportera favoriter (${(P().proposals || []).filter((x) => x.favorite).length})</button>` : ""}
        <button class="btn" data-pickmode title="Du väljer klippen – AI:n redigerar och klipper ihop dem">${svgi(ICO.check, 16)}Välj klipp själv</button>
        <button class="btn" data-act="generate" ${generating || running() ? "disabled" : ""}>${icon("redo", 16)}${generating ? "Skapar …" : "Generera nya förslag"}</button>
      </div>
    </div>
    ${promptBar()}
    <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap">${planTabs() || `<div class="chips"><button class="chip" data-act="setup-project">+ Välj filmtyper: dykfilm, reklam, musikvideo, trailer …</button></div>`}${favBar}</div>
    ${proposalGroups(shown)}
    <details class="more" ${state.moreOpen !== false ? "open" : ""} data-more>
      <summary>Stilar, berättelse och effekter för "Generera nya förslag"</summary>
      <div class="stack" style="gap:18px;padding-top:14px">
        <div class="stack" style="gap:8px"><b>Vad ska förslagen vara?</b>${varietyToggle()}</div>
        <div class="stack" style="gap:8px"><b>Berättelse</b><div class="chips">${themeSel}</div></div>
        <div class="stack" style="gap:10px"><b>Stil</b>${styleSel}</div>
        <div class="stack" style="gap:8px"><b>Effekter <span class="muted" style="font-weight:400">· AI lägger till där det passar, slå av det du inte vill ha</span></b><div class="chips">${fxSel}</div></div>
        <a href="#" data-step-link="import" style="font-size:13px">Ändra format, längd eller musik</a>
      </div>
    </details>
    ${props.length > 8 && !remote() ? `<div class="row" style="justify-content:center;margin-top:18px"><button class="btn small" data-act="prune">${icon("trash", 14)}Rensa gamla förslag</button>
      <span class="muted" style="font-size:12px">Favoriter, redigerade och de 6 senaste behålls.</span></div>` : ""}
  </main>`;
}

/* Förslagen i omgångar, nyast först. Inget försvinner när nya skapas. */
function batchLabel(t) {
  if (!t) return "Tidigare";
  const d = new Date(t * 1000), now = new Date();
  const hm = d.toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });
  const days = Math.round((new Date(now.toDateString()) - new Date(d.toDateString())) / 864e5);
  return days === 0 ? `Idag ${hm}` : days === 1 ? `Igår ${hm}` : `${d.toLocaleDateString("sv-SE", { day: "numeric", month: "short" })} ${hm}`;
}
function proposalGroups(list) {
  if (!list.length) return '<div class="props"><div class="empty">Beskriv filmen ovan, välj filmtyper eller klicka på "Generera nya förslag".</div></div>';
  const groups = [];
  list.forEach((p) => {
    const key = p.batch || p.created || 0;
    const k = Math.round(key / 30);  // samma omgång (inom en halv minut)
    let g = groups.find((x) => x.k === k);
    if (!g) { g = { k, t: key, items: [] }; groups.push(g); }
    g.items.push(p);
  });
  groups.sort((a, b) => b.t - a.t);
  const open = state.oldOpen ? groups.length : 3;
  const plansOf = (g) => [...new Set(g.items.map((p) => (filmTypes()[p.plan] || {}).label || (p.plan === "custom" ? "Egna förslag" : p.plan === "fromclips" ? "Av valda klipp" : p.style_label)))].slice(0, 3).join(", ");
  const html = groups.slice(0, open).map((g, gi) => `<section class="pgroup">
      <div class="pgroup-head"><b>${esc(batchLabel(g.t))}</b><span class="muted">${esc(plansOf(g))} · ${g.items.length} förslag</span>
        ${g.items.some((p) => state.fresh && state.fresh.has(p.id)) ? '<span class="badge newbadge">Ny</span>' : ""}</div>
      ${state.propCompact ? `<div class="prows">${g.items.map(propRow).join("")}</div>` : `<div class="props">${g.items.map(propCard).join("")}</div>`}</section>`).join("");
  const rest = groups.length - open;
  return html + (rest > 0 ? `<div class="row" style="justify-content:center;margin:14px 0"><button class="btn" data-act="old-open">Visa äldre omgångar (${rest})</button></div>` : "") + compareBar();
}

/* ---------- vy: exportera ---------- */
const isExported = (x) => Object.entries(x.renders || {}).some(([k, v]) => k !== "preview" && k !== "v" && typeof v === "string" && !/_preview/.test(v));
// Exportlistan: favoriter, redan exporterade och de du själv lagt till – inte hela senaste omgången
function exportList() {
  const props = P().proposals || [];
  const picks = state.exportPicks || (state.exportPicks = []);
  const hidden = state.exportHidden || (state.exportHidden = []);
  const out = [];
  [...picks.map(propById), ...props.filter((x) => x.favorite), ...props.filter(isExported)]
    .forEach((x) => { if (x && !out.includes(x) && (!hidden.includes(x.id) || picks.includes(x.id))) out.push(x); });
  return out;
}
function viewExport() {
  const props = P().proposals || [];
  if (state.exportProp && propById(state.exportProp) && !(state.exportPicks || []).includes(state.exportProp)) {
    (state.exportPicks = state.exportPicks || []).unshift(state.exportProp);  // kom hit via Exportera på ett förslag
    state.exportHidden = (state.exportHidden || []).filter((x) => x !== state.exportProp);
  }
  const list = exportList();
  if (!state.exportProp || !list.some((x) => x.id === state.exportProp)) state.exportProp = list[0] && list[0].id;
  const p = propById(state.exportProp);
  const others = props.filter((x) => !list.includes(x));
  const addSel = others.length ? `<select class="selfield" data-expadd aria-label="Lägg till ett förslag" style="max-width:420px">
      <option value="">+ Lägg till ett förslag att exportera …</option>${others.map((x) => `<option value="${x.id}">${esc(x.title || x.style_label)} · ${esc(x.style_label)} · ${fmtDur(x.length)} · ${esc(x.format)}</option>`).join("")}</select>` : "";
  if (!p) {
    return `<main class="main"><div class="head"><h1>Exportera</h1><p class="lead">Här visas förslagen du vill exportera: dina favoriter (★), de du redan exporterat och de du lägger till.</p></div>
      <div class="empty stack" style="gap:12px;align-items:flex-start">${props.length ? `<span>Inga förslag valda för export än. Stjärnmärk förslag på sidan Förslag, tryck Exportera på ett förslag – eller lägg till ett här:</span>${addSel}` : "Skapa ett filmförslag först."}</div></main>`;
  }
  const choices = list.map((x) => `<div class="xrow">
      <button class="card-btn" data-pick="${x.id}" aria-pressed="${x.id === p.id}" style="flex-direction:row;align-items:center;gap:14px;flex:1;min-width:0">
        <img alt="" style="width:46px;height:46px;border-radius:8px;object-fit:cover;flex:none" src="${x.shots[0] ? frameUrl(x.shots[0].clip_id, x.shots[0].src_start + 1, 120) : ""}">
        <span class="stack" style="gap:2px;min-width:0"><b class="ell">${esc(x.title || x.style_label)}</b><small class="ell">${esc(x.style_label)} · ${x.n_shots} klipp · ${fmtDur(x.length)} · ${esc(x.format)}${isExported(x) ? " · <b style='color:var(--good,#5DD39E);font-weight:600'>exporterad</b>" : ""}</small></span></button>
      <button class="btn small icon favbtn" data-propfav="${x.id}" aria-pressed="${!!x.favorite}" title="${x.favorite ? "Favorit" : "Gör till favorit"}" aria-label="Favorit">${icon("star", 15)}</button>
      <button class="btn small icon" data-exphide="${x.id}" title="Ta bort från exportlistan (förslaget finns kvar)" aria-label="Ta bort från exportlistan">${svgi(ICO.x, 15)}</button>
      ${remote() ? "" : `<button class="btn small icon ${state.delAsk === x.id ? "danger" : ""}" data-propdel="${x.id}" title="${state.delAsk === x.id ? "Tryck igen för att radera förslaget" : "Radera förslaget helt"}" aria-label="Radera förslaget">${icon("trash", 15)}</button>`}
    </div>`).join("");
  const resBtns = [["720p", "720p"], ["1080p", "1080p"], ["4k", "4K"]].map(([k, l]) => `<button data-res="${k}" aria-pressed="${state.exportRes === k}">${l}</button>`).join("");
  const busy = running("render");
  const j = job();
  const allExp = !!state.expAll;
  const files = [];
  (allExp ? props : [p]).forEach((x) => Object.entries(x.renders || {})
    .filter(([k, v]) => k !== "preview" && k !== "v" && typeof v === "string" && !/_preview/.test(v))
    .forEach(([k, name]) => files.push([k, name, x])));
  const delBtn = (name, x) => remote() ? "" : `<button class="btn small icon" data-delexp="${esc(name)}" data-delprop="${esc(x.id)}" aria-label="Ta bort ${esc(name)}" title="Ta bort filmen">${icon("trash", 14)}</button>`;
  const fileRows = files.map(([k, name, x]) => k === "otio"
    ? `<div class="file"><span class="grow"><b title="${esc(name)}">${esc(name)}</b><small class="muted">Tidslinje för DaVinci Resolve: Arkiv › Importera › Tidslinje</small></span>${remote() ? "" : `<button class="btn small" data-reveal="${esc(name)}" data-revprop="${esc(x.id)}">${revealLabel()}</button>`}${delBtn(name, x)}</div>`
    : `<div class="file"><span class="grow"><b title="${esc(name)}">${esc(name)}</b><small class="muted">${esc(k.toUpperCase())} · ${esc(x.format)}${allExp ? ` · ${esc(x.title || x.style_label)}` : ""}</small></span>${remote()
        ? `<a class="btn small" href="${mediaUrl("renders", name)}" download="${esc(name)}">Spara på enheten</a>`
        : `<a class="btn small" target="_blank" rel="noopener" href="${mediaUrl("renders", name)}">Öppna</a><button class="btn small" data-reveal="${esc(name)}" data-revprop="${esc(x.id)}">${revealLabel()}</button>${delBtn(name, x)}`}</div>`).join("");
  const main = `<main class="main">
    <div class="head"><h1>Exportera filmen</h1><p class="lead">Renderas från originalfilerna i full kvalitet. En tidslinje (.otio) skapas samtidigt för finredigering.</p></div>
    <section class="stack"><div class="spread" style="gap:10px;flex-wrap:wrap"><h2>Förslag att exportera</h2>${addSel}</div>
      <p class="muted" style="margin:0;font-size:13px">Dina favoriter (★), de du redan exporterat och de du lagt till. ✕ tar bort förslaget från listan, papperskorgen raderar det helt.</p>
      <div class="stack" style="gap:8px">${choices}</div></section>
    ${exportPlatforms(p)}
    <section class="stack"><h2>Upplösning</h2><div class="seg" role="group" aria-label="Upplösning" style="grid-template-columns:repeat(3,minmax(0,1fr));max-width:420px">${resBtns}</div>
      <p class="muted" style="margin:0;font-size:13px">Förslaget är gjort i ${esc(p.format)}. Andra plattformar får en anpassad kopia.</p></section>
    ${busy ? `<div class="progress"><div class="spread" style="font-size:13px"><b data-live-text>${esc(j.message || "")}</b><span class="muted num" data-live-pct>${Math.round((j.progress || 0) * 100)} %</span></div><div class="bar"><div data-live-fill style="width:${(j.progress || 0) * 100}%"></div></div></div>` : ""}
  </main>`;
  const panel = `<aside class="panel" aria-label="Exportera">
    <section class="stack"><div class="spread"><h2>Exporterade filer</h2>
      <label class="row" style="gap:6px;font-size:13px"><input type="checkbox" data-expall ${allExp ? "checked" : ""} style="accent-color:var(--accent)">Alla förslag</label></div>
      <div class="files">${fileRows || `<p class="muted" style="margin:0">${allExp ? "Inga exporter i projektet ännu." : "Inga exporter ännu för det här förslaget."}</p>`}</div></section>
    <div class="push stack" style="gap:10px">
      ${exportWhere()}
      <button class="btn primary big" data-act="export-queue" ${state.exportPlats && state.exportPlats.length ? "" : "disabled"}>${icon("download", 18)}Exportera ${(state.exportPlats || []).length * (state.exportLangs || ["sv"]).length > 1 ? `${(state.exportPlats || []).length * (state.exportLangs || ["sv"]).length} filmer` : "filmen"} (${state.exportRes === "4k" ? "4K" : state.exportRes})</button>
      <p class="muted" style="margin:0;font-size:12px">Exporten körs i bakgrunden – du får en notis när filmen är klar. Kodning: ${esc((state.info && state.info.encoder) || "")}.</p></div>
  </aside>`;
  return main + panel;
}

/* ---------- mobil via wifi ---------- */
async function openLan() {
  let st;
  try { st = await api("GET", "/api/lan"); } catch (e) { return fail(e); }
  const m = $("#modal");
  const body = st.enabled
    ? `<p class="lead">Öppna adressen i mobilens eller surfplattans webbläsare. Enheten måste vara på samma wifi som datorn.</p>
       <div class="stack" style="gap:8px">${(st.urls.length ? st.urls : [`port ${st.port}`]).map((u) => `<div class="lan-url num">${esc(u)}</div>`).join("")}</div>
       <div class="stack" style="gap:4px"><span class="eyebrow">Kod</span><div class="lan-key num">${esc(st.key)}</div></div>
       <p class="muted" style="margin:0;font-size:13px">På mobilen kan du granska analysen, markera favoriter, skapa förslag, förhandsvisa och exportera. Import och musik väljs på datorn. Första gången kan brandväggen fråga om tillåtelse.</p>
       <div class="row"><button class="btn" data-act="lan-off">Stäng av</button><button class="btn primary" data-act="modal-close">Klar</button></div>`
    : `<p class="lead">Styr DeHazeIQ från mobil eller surfplatta via wifi. Datorn gör allt tungt arbete, filmerna stannar på datorn.</p>
       <p class="muted" style="margin:0;font-size:13px">Bara enheter på samma nätverk som har koden kommer åt programmet.</p>
       <div class="row"><button class="btn" data-act="modal-close">Avbryt</button><button class="btn primary" data-act="lan-on">${icon("wifi", 16)}Slå på</button></div>`;
  m.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="lanTitle"><h2 id="lanTitle" style="font-size:18px">${icon("phone", 18)} Mobil och surfplatta</h2>${body}</div>`;
  m.hidden = false;
}

async function setLan(enable) {
  try { await api("POST", "/api/lan", { enable }); } catch (e) { return fail(e); }
  return openLan();
}

/* ---------- render ---------- */
/* Projektflikar: ett projekt per flik, som i en webbläsare. Varje projekt minns var man var. */
function renderTabs() {
  const nav = $("#ptabs");
  if (!nav) return;
  const ps = (state.projects || []).slice().sort((a, b) => (a.created || 0) - (b.created || 0));  // fast ordning
  if (!ps.length) { nav.hidden = true; return; }
  nav.hidden = false;
  const dup = (n) => ps.filter((x) => x.name === n).length > 1;
  nav.innerHTML = ps.map((p) => `<button class="ptab ${p.id === state.pid ? "active" : ""}" data-ptab="${esc(p.id)}" title="${esc(p.name)} · ${p.clips} klipp">
      ${p.busy ? '<span class="pdot" aria-label="arbetar"></span>' : ""}<span class="ptname">${esc(p.name)}${dup(p.name) ? ` <span class="muted">· ${p.clips} klipp</span>` : ""}</span></button>`).join("")
    + (remote() ? "" : `<button class="ptab add" data-act="new-import" title="Nytt projekt: välj en mapp med klipp" ${running() ? "" : ""}>+ Nytt projekt</button>`);
  const act = nav.querySelector(".active");
  if (act && act.scrollIntoView && !state.tabsScrolled) { act.scrollIntoView({ block: "nearest", inline: "nearest" }); state.tabsScrolled = true; }
}
async function switchProject(pid) {
  if (pid === state.pid) return;
  state.viewBy = state.viewBy || {};
  if (state.pid) state.viewBy[state.pid] = state.view === "edit" || state.view === "setup" ? "proposals" : state.view;
  try {
    await loadProject(pid);
    const has = (P().proposals || []).length;
    state.view = state.viewBy[pid] || (has ? "proposals" : running() ? "import" : "import");
    state.tabsScrolled = false;
    render();
    pollJob();
  } catch (e) { fail(e); }
}
let tabsTimer = null;
function watchTabs() {  // uppdatera "arbetar"-pricken på flikarna
  clearInterval(tabsTimer);
  tabsTimer = setInterval(async () => {
    if (document.hidden) return;
    try {
      const ps = await api("GET", "/api/projects");
      const before = JSON.stringify((state.projects || []).map((p) => [p.id, p.busy, p.name, p.clips]));
      if (JSON.stringify(ps.map((p) => [p.id, p.busy, p.name, p.clips])) !== before) { state.projects = ps; renderTabs(); }
    } catch (e) { /* tyst */ }
  }, 4000);
}

function render() {
  renderTop();
  renderTabs();
  const v = $("#view");
  if (state.view === "setup" && state.setup) { v.innerHTML = viewSetup(); return; }
  if (state.view === "queue") { v.innerHTML = viewQueue(); return; }
  if (state.view === "storage") { v.innerHTML = viewStorage(); return; }
  if (!P()) {
    v.innerHTML = `<main class="main" style="max-width:600px;margin:56px auto;align-items:center">
      <div class="hero"><img src="/static/logo.png" alt="DeHazeIQ">
        <h1>Välkommen till DeHazeIQ</h1><p class="tagline">AI-powered video editing, without the hassle</p>
        <p class="lead">Välj mappen med dina filmklipp. Resten sköts automatiskt: analys, bortval av suddiga klipp och tre färdiga filmförslag.</p>
        ${remote() ? '<p class="lead">Starta en import på datorn.</p>' : `<button class="btn primary big" style="padding:0 28px" data-act="new-import">${icon("folder", 18)}Välj mapp med filmklipp</button>
        <button class="btn small" data-act="new-import-files">eller välj enskilda filer</button>
        <form class="pathrow" id="welcomePath"><label class="sr" for="welcomeInput">Sökväg</label><input class="field" id="welcomeInput" placeholder="… eller klistra in en sökväg"><button class="btn" type="submit">Starta</button></form>`}</div></main>`;
    return;
  }
  const views = { import: viewImport, analyze: viewAnalyze, proposals: viewProposals, export: viewExport,
    queue: viewQueue, setup: viewSetup, edit: viewEdit, music: viewMusic };
  v.innerHTML = (views[state.view] || viewImport)();
}

/* ---------- händelser ---------- */
document.addEventListener("click", async (ev) => {
  const t = ev.target.closest("button, a[data-step-link], a[data-edtext], summary");
  if (!t) return;
  const d = t.dataset;
  if (t.tagName === "SUMMARY") { state.moreOpen = !t.parentElement.open; return undefined; }
  if (d.stepLink) { ev.preventDefault(); state.view = d.stepLink; return render(); }
  if (d.edtext) { ev.preventDefault(); openEditor(d.edtext); state.ed.tab = "text"; return render(); }
  if (d.variety !== undefined) {
    if (d.vkey === "setup") state.setup.variety = d.variety; else state.variety = d.variety;
    return render();
  }
  if (d.variants) {
    try {
      await api("POST", `/api/p/${state.pid}/proposal/${d.variants}/variants`, { count: 3 });
      state.expectJob = true; loadQueue();
      toast("Gör tre varianter i bakgrunden – de dyker upp bland förslagen.", true);
      pollJob();
    } catch (e) { fail(e); }
    return undefined;
  }
  if (d.step) { state.view = d.step; return render(); }
  if (d.proj) {
    await loadProject(d.proj);
    state.view = running("auto") || (P().proposals || []).length ? "proposals" : analyzed().length ? "analyze" : "import";
    return render();
  }
  if (d.rename) return openRename(d.rename);
  if (d.relink) {
    const [path] = await choosePaths("file");
    if (!path) return undefined;
    try {
      const r = await api("POST", `/api/p/${state.pid}/clip/${d.relink}/relink`, { path });
      toast(r.fixed > 1 ? `Hittade ${r.fixed} filer i samma mapp.` : "Klippet är kopplat igen.", true);
      await loadProject(state.pid); render();
    } catch (e) { fail(e); }
    return undefined;
  }
  if (d.delete) return openDelete(d.delete);
  if (d.delConfirm) return deleteProject(d.delConfirm);
  if (d.format) return saveSettings({ format: d.format });
  if (d.length) return saveSettings({ length: Number(d.length) });
  if (d.style) return saveSettings({ style: d.style });
  if (d.effect) return toggleEffect(d.effect);
  if (d.vlmModel) {
    try {
      const r = await api("POST", "/api/vlm/model", { id: d.vlmModel });
      const m = (r.models || []).find((x) => x.id === d.vlmModel) || {};
      if (!m.installed) { await api("POST", "/api/vlm/download", { model_id: d.vlmModel }); toast(`Laddar ner ${m.name} (${m.size_gb} GB) …`, true); }
      else toast(`${m.name} vald. Kör djupanalysen igen för att använda den.`, true);
      state.vlmPick = false;
    } catch (e) { fail(e); }
    return loadVlm();
  }
  if (d.wlang) { try { await api("POST", "/api/whisper/settings", { lang: d.wlang }); } catch (e) { fail(e); } return loadVlm(); }
  if (d.wmodel) {
    try {
      const r = await api("POST", "/api/whisper/settings", { model: d.wmodel });
      const m = (r.models || []).find((x) => x.id === d.wmodel) || {};
      if (!m.installed) await api("POST", "/api/whisper/download", { model_id: d.wmodel });
    } catch (e) { fail(e); }
    return loadVlm();
  }
  if (d.theme !== undefined) { state.theme = d.theme || null; return render(); }
  if (d.filter) { state.filter = d.filter; return render(); }
  if (d.fav) return toggleClip(d.fav, "favorite");
  if (d.ex) return toggleClip(d.ex, "excluded");
  if (d.preview) return renderProp(d.preview, "preview");
  if (d.regen) return regenerate(d.regen);
  if (d.ptab) return switchProject(d.ptab);
  if (d.favonly) { state.favOnly = !state.favOnly; return render(); }
  if (d.act === "old-open") { state.oldOpen = true; return render(); }
  if (d.act === "clear-ask") {
    const all = P().proposals || [], fav = all.filter((x) => x.favorite).length;
    const m = $("#modal");
    m.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="clrTitle">
      <h2 id="clrTitle" style="font-size:18px">Ta bort alla förslag?</h2>
      <p class="muted" style="margin:0">${all.length} förslag och deras förhandsvisningar tas bort. Klippen, analysen och filmer du redan exporterat ligger kvar – du kan skapa nya förslag direkt.</p>
      ${fav ? `<label class="row" style="gap:10px"><input type="checkbox" id="clrKeepFav" checked style="width:18px;height:18px;accent-color:var(--accent)">${fav === 1 ? "Behåll min favorit" : `Behåll mina ${fav} favoriter`}</label>` : ""}
      <div class="row" style="justify-content:flex-end"><button class="btn" data-act="modal-close">Avbryt</button>
        <button class="btn danger" data-act="clear-go">${icon("trash", 15)}Ta bort förslagen</button></div></div>`;
    m.hidden = false;
    return undefined;
  }
  if (d.act === "clear-go") {
    const keepFav = $("#clrKeepFav") ? $("#clrKeepFav").checked : false;
    try {
      const r = await api("POST", `/api/p/${state.pid}/clear`, { keep_favorites: keepFav });
      P().proposals = r.proposals;
      state.shown = r.proposals.map((x) => x.id); state.fresh = new Set(); state.cmp = []; state.oldOpen = false;
      $("#modal").hidden = true;
      actionToast(`${r.removed} förslag borttagna${r.proposals.length ? `, ${r.proposals.length} favoriter kvar` : ""}.`,
        [{ label: "Ångra", fn: async () => { const u = await api("POST", `/api/p/${state.pid}/unclear`, {}); P().proposals = u.proposals; state.shown = u.proposals.map((x) => x.id); render(); toast(`${u.restored} förslag tillbaka.`, true); } }], 12000);
    } catch (e) { fail(e); }
    return render();
  }
  if (d.act === "prune") {
    if (state.pruneAsk !== state.pid) { state.pruneAsk = state.pid; toast("Tryck en gång till för att rensa. Favoriter, redigerade och de 6 senaste behålls.", true); setTimeout(() => { state.pruneAsk = null; }, 4000); return undefined; }
    state.pruneAsk = null;
    try {
      const r = await api("POST", `/api/p/${state.pid}/prune`, { keep: 6 });
      P().proposals = r.proposals;
      toast(`${r.removed} gamla förslag togs bort.`, true);
    } catch (e) { fail(e); }
    return render();
  }
  if (d.exphide) {  // ta bort från exportlistan (förslaget finns kvar)
    const x = propById(d.exphide);
    state.exportPicks = (state.exportPicks || []).filter((id) => id !== d.exphide);
    state.exportHidden = [...new Set([...(state.exportHidden || []), d.exphide])];
    if (state.exportProp === d.exphide) state.exportProp = null;
    if (x && x.favorite) {
      try { const r = await api("POST", `/api/p/${state.pid}/proposal/${d.exphide}/favorite`, { on: false }); Object.assign(x, r.proposal || { favorite: false }); } catch (e) { fail(e); }
    }
    return render();
  }
  if (d.propfav) {
    const pr = propById(d.propfav);
    try {
      const r = await api("POST", `/api/p/${state.pid}/proposal/${d.propfav}/favorite`, { on: !pr.favorite });
      Object.assign(pr, r.proposal);
    } catch (e) { fail(e); }
    return render();
  }
  if (d.propdel) {
    if (state.delAsk !== d.propdel) {  // första trycket frågar, andra tar bort
      state.delAsk = d.propdel;
      clearTimeout(state.delTimer);
      state.delTimer = setTimeout(() => { state.delAsk = null; render(); }, 3500);
      return render();
    }
    state.delAsk = null;
    try {
      await api("POST", `/api/p/${state.pid}/proposal/${d.propdel}/delete`, {});
      P().proposals = (P().proposals || []).filter((x) => x.id !== d.propdel);
      state.shown = (state.shown || []).filter((x) => x !== d.propdel);
      toast("Förslaget togs bort.", true);
    } catch (e) { fail(e); }
    return render();
  }
  if (d.export) { state.exportProp = d.export; state.view = "export"; return render(); }
  if (d.pick) { state.exportProp = d.pick; return render(); }
  if (d.res) { state.exportRes = d.res; return render(); }
  if (d.reveal) return reveal(d.revprop || state.exportProp, d.reveal);
  if (d.show) { state.shown = [d.show, ...state.shown.filter((x) => x !== d.show)].slice(0, 3); saveShown(); return render(); }
  switch (d.act) {
    case "new-import": return newImport(await choosePaths("folder"));
    case "new-import-files": return newImport(await choosePaths("files"));
    case "add-folder": return addToProject(await choosePaths("folder"));
    case "add-files": return addToProject(await choosePaths("files"));
    case "auto": return runAuto();
    case "analyze": return startAnalyze(false);
    case "reanalyze": return startAnalyze(true);
    case "update-analysis": return startAnalyze(false);
    case "vlm-download":
      await api("POST", "/api/vlm/download", {});
      return loadVlm();
    case "vlm-pick": state.vlmPick = !state.vlmPick; return loadVlm();
    case "whisper-download":
      await api("POST", "/api/whisper/download", {});
      return loadVlm();
    case "speech":
      await api("POST", `/api/p/${state.pid}/speech`, { redo: true });
      state.expectJob = true;
      return pollJob();
    case "deep":
      await api("POST", `/api/p/${state.pid}/deep`, { redo: true });
      state.expectJob = true;
      return pollJob();
    case "generate": return generate();
    case "search": return runSearch();
    case "search-clear": state.search = null; return render();
    case "search-film": {
      const q = state.search.query;
      return runPlan({ type: "prompt", query: q, title: q.charAt(0).toUpperCase() + q.slice(1), prompt: q,
        platform: "reels", count: 3 });
    }
    case "prompt-parse": return parsePrompt();
    case "prompt-clear": state.prompt = null; return render();
    case "prompt-run": return runPlan(state.prompt.res.plan);
    case "music": return chooseMusic();
    case "music-remove": return removeMusic();
    case "export": return renderProp(state.exportProp, state.exportRes);
    case "lan": return openLan();
    case "diagnostics":
      try {
        const r = await api("POST", `/api/p/${state.pid}/diagnostics`);
        if (remote()) window.location.href = mediaUrl("renders", r.file);
        else toast(`Rapporten är sparad: ${r.file}\nSkicka den till Claude för att justera urvalet.`, true);
      } catch (e) { fail(e); }
      return undefined;
    case "lan-on": return setLan(true);
    case "lan-off": return setLan(false);
    case "modal-close": $("#modal").hidden = true; return undefined;
    default: return undefined;
  }
});

document.addEventListener("change", async (ev) => {
  const t = ev.target;
  if (!t.dataset || t.dataset.phase === undefined) return;
  try {
    const r = await api("POST", `/api/p/${state.pid}/clip/${t.dataset.phase}`, { phase: t.value || null });
    const c = clips().find((x) => x.id === t.dataset.phase);
    if (c) c.phase_manual = r.phase_manual;
    toast(t.value ? "Klippet hamnar nu på rätt plats i dykfilmerna." : "AI avgör var klippet hör hemma.", true);
  } catch (e) { fail(e); }
});

document.addEventListener("keydown", (ev) => {
  if (ev.key !== "Enter" || ev.isComposing) return;
  if (ev.target.id === "searchQ") { ev.preventDefault(); runSearch(); }
  if (ev.target.id === "promptText") { ev.preventDefault(); parsePrompt(); }
});

document.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  if (ev.target.id === "renameForm") {
    const pid = ev.target.dataset.pid;
    const name = $("#rnName").value.trim();
    if (!name) return;
    try {
      await api("POST", `/api/p/${pid}/rename`, { name });
      $("#modal").hidden = true;
      await loadProjects();
      if (state.pid === pid) P().name = name;
      render();
    } catch (e) { fail(e); }
  } else if (ev.target.id === "pathForm") {
    const v = $("#pathInput").value.trim();
    if (v) addToProject(v.split("\n").map((x) => x.trim()).filter(Boolean));
  } else if (ev.target.id === "welcomePath") {
    const v = $("#welcomeInput").value.trim();
    if (v) newImport(v.split("\n").map((x) => x.trim()).filter(Boolean));
  }
});

/* ---------- start ---------- */
(async function init() {
  try {
    state.info = await api("GET", "/api/info");
    loadVlm();
    await loadProjects();
    const saved = localStorage.getItem("tv.pid");
    const pid = state.projects.find((p) => p.id === saved) ? saved : (state.projects[0] && state.projects[0].id);
    if (pid) {
      await loadProject(pid);
      if (running("auto") || (P().proposals || []).length) state.view = "proposals";
      else if (analyzed().length) state.view = "analyze";
    }
  } catch (e) { fail(e); }
  render();
  watchTabs();
  if (!remote()) setTimeout(checkUpdate, 7000);
})();

// ny version på GitHub? visas som en diskret rad som går att stänga (per version)
async function checkUpdate(tries = 0) {
  try {
    const u = await api("GET", "/api/update");
    if (!u.checked) { if (tries < 5) setTimeout(() => checkUpdate(tries + 1), 5000); return; }
    let seen = ""; try { seen = localStorage.getItem("tv.updseen") || ""; } catch (_) { /* privat läge */ }
    if (!u.newer || seen === u.latest || document.querySelector(".updbar")) return;
    const bar = document.createElement("div");
    bar.className = "updbar"; bar.setAttribute("role", "status");
    bar.innerHTML = `<span>DeHazeIQ <b>${esc(u.latest)}</b> finns – du har ${esc(u.current)}.</span>
      <a class="btn small primary" href="${esc(u.url)}" target="_blank" rel="noopener">Hämta</a>
      <button class="btn icon small" aria-label="Stäng" title="Stäng">×</button>`;
    bar.querySelector("button").onclick = () => { try { localStorage.setItem("tv.updseen", u.latest); } catch (_) { /* */ } bar.remove(); };
    document.body.appendChild(bar);
  } catch (_) { /* tyst */ }
}
