import * as S from "./store.js";

const { R, I, G, K, P: PR = {}, Z = 0, CD = "" } = window.DATA;
const RB = Object.fromEntries(R.map((r) => [r.id, r]));
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const uid = () => Math.random().toString(36).slice(2, 9);

// ───────── datumi ─────────
const pad = (n) => String(n).padStart(2, "0");
const ds = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ds(new Date());
const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ds(d); };
const DANI = ["ned", "pon", "uto", "sre", "čet", "pet", "sub"];
const MESECI = ["januar", "februar", "mart", "april", "maj", "jun", "jul", "avgust", "septembar", "oktobar", "novembar", "decembar"];
const dayLabel = (s) => { const t = today(); if (s === t) return "Danas"; if (s === addDays(t, 1)) return "Sutra"; if (s === addDays(t, -1)) return "Juče"; const d = parse(s); return `${DANI[d.getDay()]} ${d.getDate()}. ${MESECI[d.getMonth()]}`; };

// ───────── podaci ─────────
const SLOTS = [["dorucak", "Doručak"], ["rucak", "Ručak"], ["vecera", "Večera"], ["uzina", "Užina"]];
const slotKats = { dorucak: ["dorucak"], rucak: ["rucak", "vecera", "domaca"], vecera: ["vecera", "rucak", "domaca"], uzina: ["uzina", "dorucak"] };
const defSettings = { people: [{ id: "a", ime: "Bogdan", cilj: 2200 }, { id: "b", ime: "Dunja", cilj: 1700 }] };
const settings = () => { const s = S.get("settings", defSettings); const b = s.people.find((p) => p.id === "b"); if (b && b.ime === "Ona") b.ime = "Dunja"; return s; };
const people = () => settings().people;
const pname = (id) => people().find((p) => p.id === id)?.ime || "?";
const me = () => { try { return localStorage.getItem("nk-me"); } catch { return null; } };
const setMe = (v) => { try { localStorage.setItem("nk-me", v); } catch {} };

const monthKey = (d) => d.slice(0, 7);
const planOf = (d) => (S.get("plan-" + monthKey(d), {})[d] || {});
function setPlan(d, slot, val) {
  const k = "plan-" + monthKey(d);
  const all = structuredClone(S.get(k, {}));
  all[d] = all[d] || {};
  if (val) all[d][slot] = val; else delete all[d][slot];
  S.set(k, all);
}
const logOf = (mk) => S.get("log-" + mk, []);
function addLog(e) { const k = "log-" + monthKey(e.d); S.set(k, [...logOf(monthKey(e.d)), e]); }
function delLog(d, id) { const k = "log-" + monthKey(d); S.set(k, logOf(monthKey(d)).filter((e) => e.id !== id)); }
const pantry = () => S.get("pantry", {});
const fridge = () => S.get("fridge", []);
const prep = () => S.get("prep", []);
const extra = () => S.get("shop", []);

function watchAll() {
  const t = today();
  ["settings", "pantry", "fridge", "prep", "shop", "prices"].forEach(S.watch);
  [addDays(t, -31), t, addDays(t, 14)].forEach((d) => { S.watch("plan-" + monthKey(d)); S.watch("log-" + monthKey(d)); });
}

// ───────── količine ─────────
const unit = (id) => I[id].u;
function fmtQ(id, q) {
  const u = unit(id);
  if (u === "zacin") return typeof q === "string" ? q : "";
  if (u === "kom") { const x = Math.round(q * 4) / 4; const w = Math.floor(x), f = x - w; const fr = f === 0.25 ? "¼" : f === 0.5 ? "½" : f === 0.75 ? "¾" : ""; return (w || !fr ? w : "") + fr + " kom" + (I[id].gk ? ` (${Math.round(q * I[id].gk)} g)` : ""); }
  const x = q >= 100 ? Math.round(q / 5) * 5 : Math.round(q);
  return x >= 1000 ? (x / 1000).toLocaleString("sr-RS", { maximumFractionDigits: 2 }) + (u === "ml" ? " l" : " kg") : x + " " + u;
}
// ───────── cene ─────────
const priceOver = () => S.get("prices", {});
function priceOf(id, ov = priceOver()) { const d = PR[id]; if (!d) return null; const o = ov[id]; return { c: o ?? d[0], po: d[1], est: d[2] === "p", izm: o != null && o !== d[0] }; }
function costQ(id, q, ov) {
  if (typeof q !== "number") return 0;
  const p = priceOf(id, ov); if (!p) return 0;
  const u = unit(id), gk = I[id].gk;
  if (p.po === "kom") return u === "kom" ? q * p.c : gk ? (q / gk) * p.c : 0;
  return ((u === "kom" ? q * (gk || 0) : q) / 1000) * p.c;
}
function recipeCost(r, por, ov = priceOver()) {
  let s = 0, z = false;
  for (const [id, q] of scaled(r, por)) { if (typeof q === "number" && PR[id]) s += costQ(id, q, ov); else z = true; }
  return s + (z ? Z : 0);
}
const porCost = (r, ov) => recipeCost(r, r.porcije, ov) / r.porcije;
const din = (x) => { const v = x >= 10000 ? Math.round(x / 100) * 100 : x >= 200 ? Math.round(x / 10) * 10 : Math.round(x / 5) * 5; return v.toLocaleString("sr-RS") + " din"; };
const planCost = (from, days, ov = priceOver()) => { let s = 0; for (let i = 0; i < days; i++) for (const sl of Object.values(planOf(addDays(from, i)))) if (RB[sl.r]) s += recipeCost(RB[sl.r], sl.por, ov); return s; };
const prepCost = (ov = priceOver()) => prep().filter((b) => !b.done && RB[b.r]).reduce((a, b) => a + recipeCost(RB[b.r], b.por, ov), 0);
function avgDay(ov = priceOver()) { // prosečan dan za dvoje: doručak + ručak + večera, po jedna porcija svako
  const avg = (k) => { const L = R.filter((r) => r.kat === k); return L.reduce((a, r) => a + porCost(r, ov), 0) / L.length; };
  return 2 * (avg("dorucak") + avg("rucak") + avg("vecera"));
}

const roundUp = (id, q) => unit(id) === "kom" ? Math.ceil(q - 0.01) : q < 50 ? Math.ceil(q / 5) * 5 : Math.ceil(q / 10) * 10;
const scaled = (r, por) => r.sastojci.map(([id, q, nap]) => [id, typeof q === "number" ? (q * por) / r.porcije : q, nap]);

// ───────── kuvanje i jedenje ─────────
function cook(rid, por) {
  const r = RB[rid];
  const p = structuredClone(pantry());
  let falilo = 0;
  for (const [id, q] of scaled(r, por)) {
    if (typeof q !== "number") continue;
    const have = p[id] || 0;
    if (have < q) falilo++;
    p[id] = Math.max(0, Math.round((have - q) * 100) / 100);
  }
  S.set("pantry", p);
  const f = { id: uid(), r: rid, left: por, d: today() };
  S.set("fridge", [...fridge(), f]);
  toast(`Skuvano! Sastojci su skinuti iz ostave.${falilo ? ` (${falilo} namirnica nije bilo dovoljno)` : ""}`);
  return f.id;
}
function eat(fid, ids, d = today()) {
  const fr = structuredClone(fridge());
  const f = fr.find((x) => x.id === fid);
  if (!f) return;
  const r = RB[f.r];
  for (const pid of ids) {
    if (f.left < 1) break;
    f.left -= 1;
    addLog({ id: uid(), d, p: pid, n: r.naziv, kcal: r.kcal, pr: r.p });
  }
  S.set("fridge", fr.filter((x) => x.left >= 1));
}

// ───────── prikaz ─────────
let priceOpen = false;
document.addEventListener("toggle", (e) => { if (e.target.id === "pricebox") priceOpen = e.target.open; }, true);
let view = "plan", selDay = today(), recKat = "sve", recQ = "", shopRange = 3, calP = null, calView = "dan";
const imgUrl = (r, w = 480) => (r.foto?.src ? r.foto.src.replace("width=800", "width=" + w) : "");
const pic = (r, cls = "", w) => { const u = imgUrl(r, w); return u ? `<img class="${cls}" src="${esc(u)}" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'noimg ${cls}',textContent:'${esc(r.naziv[0])}'}))">` : `<div class="noimg ${cls}">${esc(r.naziv[0])}</div>`; };

const ICONS = {
  plan: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  recepti: '<path d="M6 3h11a1 1 0 0 1 1 1v16l-3-2-3 2-3-2-3 2V4a1 1 0 0 1 1-1z"/><path d="M9 8h6M9 12h6"/>',
  kupovina: '<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/>',
  ostava: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 10h16M4 15h16"/>',
  prep: '<rect x="3" y="8" width="18" height="10" rx="2"/><path d="M7 8V6h10v2M12 11v4"/>',
  kalorije: '<path d="M12 3c3 4 6 6.5 6 10a6 6 0 0 1-12 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3 0-6 2-8.5z"/>',
};
const TABS = [["plan", "Plan"], ["recepti", "Recepti"], ["kupovina", "Kupovina"], ["ostava", "Ostava"], ["prep", "Meal prep"], ["kalorije", "Kalorije"]];

function render() {
  $("#tabs").innerHTML = TABS.map(([k, l]) => `<button data-tab="${k}" ${view === k ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>${l}</button>`).join("");
  $("#who").textContent = me() ? pname(me()) : "Ko si ti?";
  $("#sync").textContent = S.getMode() === "cloud" ? "deljeno" : "samo ovaj telefon";
  $("#main").innerHTML = ({ plan: vPlan, recepti: vRecepti, kupovina: vKupovina, ostava: vOstava, prep: vPrep, kalorije: vKalorije })[view]();
}

// PLAN
function vPlan() {
  const t = today();
  const days = Array.from({ length: 15 }, (_, i) => addDays(t, i - 1));
  const p = planOf(selDay);
  const strip = days.map((d) => { const pd = planOf(d); const n = Object.keys(pd).length; const dt = parse(d); return `<button data-act="day" data-d="${d}" aria-pressed="${d === selDay}">${d === t ? "danas" : DANI[dt.getDay()]}<b>${dt.getDate()}</b><span class="dot">${"•".repeat(n)}</span></button>`; }).join("");
  const slots = SLOTS.map(([k, l]) => {
    const s = p[k];
    if (!s) return `<div class="box row"><div class="sp"><b>${l}</b><div class="mut">Još nije izabrano</div></div><button class="btn sec" data-act="pick" data-slot="${k}">Izaberi</button></div>`;
    const r = RB[s.r];
    if (!r) return "";
    return `<div class="box"><div class="slot">${pic(r, "", 240)}<div class="t"><small>${l}</small><b>${esc(r.naziv)}</b><span class="tag">${r.kcal} kcal</span> <span class="mut">${r.vreme} min · ~${din(recipeCost(r, s.por))}</span> ${s.done ? '<span class="tag ok">Skuvano</span>' : ""}</div></div>
      <div class="row" style="margin-top:10px"><div class="stp"><button data-act="por" data-slot="${k}" data-v="-1" aria-label="Manje porcija">−</button><output>${s.por}</output><button data-act="por" data-slot="${k}" data-v="1" aria-label="Više porcija">+</button></div><span class="mut">porcija</span><span class="sp"></span>
      <button class="btn ghost sm" data-act="open" data-r="${r.id}" data-por="${s.por}">Recept</button>
      ${s.done ? "" : `<button class="btn sm" data-act="cookslot" data-slot="${k}">Skuvano</button>`}
      <button class="btn ghost sm" data-act="unslot" data-slot="${k}" aria-label="Ukloni">✕</button></div></div>`;
  }).join("");
  const need = shoppingList(1, selDay);
  const fr = fridge();
  const dc = planCost(selDay, 1);
  return `<h2>${dayLabel(selDay)}</h2><div class="days">${strip}</div>
  ${dc ? `<p class="mut" style="margin:0 0 10px">Cena namirnica za ovaj dan: <b>~${din(dc)}</b></p>` : ""}
  ${need.length ? `<div class="box row"><div class="sp"><b>Za ${selDay === t ? "danas" : "ovaj dan"} treba kupiti ${need.length} ${need.length === 1 ? "stvar" : "stvari"}</b><div class="mut">${esc(need.slice(0, 4).map((x) => x.n).join(", "))}${need.length > 4 ? "…" : ""}</div></div><button class="btn sec" data-tab="kupovina">Spisak</button></div>` : ""}
  ${slots}
  ${fr.length ? `<h3>U frižideru</h3>${fr.map(fridgeRow).join("")}` : ""}`;
}
const fridgeRow = (f) => { const r = RB[f.r]; return r ? `<div class="box row"><div class="sp"><b>${esc(r.naziv)}</b><div class="mut">${f.left} ${f.left === 1 ? "porcija" : "porcija"} · ${r.kcal} kcal po porciji</div></div><button class="btn sm" data-act="eat" data-f="${f.id}">Jedemo</button><button class="btn ghost sm" data-act="unfridge" data-f="${f.id}" aria-label="Ukloni iz frižidera">✕</button></div>` : ""; };

// RECEPTI
function vRecepti() {
  const q = recQ.toLowerCase();
  const L = R.filter((r) => (recKat === "sve" || r.kat === recKat) && (!q || (r.naziv + " " + r.opis + " " + r.sastojci.map(([id]) => I[id].n).join(" ")).toLowerCase().includes(q)));
  return `<h2>Recepti</h2><input type="search" id="recq" placeholder="Traži (npr. piletina, losos, jaja)" value="${esc(recQ)}" style="width:100%">
  <div class="chips">${[["sve", "Sve"], ...Object.entries(K)].map(([k, l]) => `<button data-act="kat" data-k="${k}" aria-pressed="${recKat === k}">${l}</button>`).join("")}</div>
  <div class="grid">${L.map(card).join("") || '<p class="empty">Nema recepata za ovu pretragu.</p>'}</div>`;
}
const card = (r) => `<button class="card" data-act="open" data-r="${r.id}">${pic(r)}<div class="cb"><b>${esc(r.naziv)}</b><div class="row"><span class="tag">${r.kcal} kcal</span><span>${r.p} g prot.</span><span>${r.vreme >= 60 ? Math.round(r.vreme / 6) / 10 + " h" : r.vreme + " min"}</span></div><div class="mut" style="font-size:13px;margin-top:2px">~${din(porCost(r))} po porciji</div></div></button>`;

// KUPOVINA
function shoppingList(days, from = today()) {
  const need = {};
  const add = (rid, por) => { const r = RB[rid]; if (!r) return; for (const [id, q] of scaled(r, por)) { if (typeof q === "number") need[id] = (need[id] || 0) + q; else need[id] = need[id] ?? "zacin"; } };
  for (let i = 0; i < Math.max(days, 1); i++) { const d = addDays(from, i); for (const s of Object.values(planOf(d))) if (!s.done) add(s.r, s.por); }
  if (days >= 7) for (const b of prep()) if (!b.done) add(b.r, b.por);
  const p = pantry(), out = [];
  for (const [id, q] of Object.entries(need)) {
    if (q === "zacin") { if (!p[id]) out.push({ id, n: I[id].n, q: null, txt: "nemamo" }); continue; }
    const miss = q - (p[id] || 0);
    if (miss > 0.01) { const rq = roundUp(id, miss); out.push({ id, n: I[id].n, q: rq, txt: fmtQ(id, rq), c: costQ(id, rq) }); }
  }
  const GO = Object.keys(G);
  return out.sort((a, b) => GO.indexOf(I[a.id].g) - GO.indexOf(I[b.id].g) || a.n.localeCompare(b.n, "sr"));
}
function vKupovina() {
  const L = shoppingList(shopRange);
  const ex = extra();
  let lastG = "";
  const rows = L.map((x) => { const g = I[x.id].g; const h = g !== lastG ? `<li class="grp">${G[g]}</li>` : ""; lastG = g; return h + `<li><input type="checkbox" data-act="buy" data-id="${x.id}" data-q="${x.q ?? ""}" aria-label="Kupljeno: ${esc(x.n)}"><span class="n sp">${esc(x.n)}</span><span class="qty">${esc(x.txt)}</span><span class="mut pc">${x.c ? "~" + din(x.c) : ""}</span></li>`; }).join("");
  const tot = L.reduce((a, x) => a + (x.c || 0), 0) + (L.some((x) => x.q === null) ? Z : 0);
  const ov = priceOver();
  const wk = planCost(today(), 7, ov) + prepCost(ov), ad = avgDay(ov);
  const priceRows = Object.keys(PR).filter((id) => I[id]).sort((a, b) => Object.keys(G).indexOf(I[a].g) - Object.keys(G).indexOf(I[b].g) || I[a].n.localeCompare(I[b].n, "sr")).map((id) => { const p = priceOf(id, ov);
    return `<li><span class="n sp">${esc(I[id].n)}${p.est ? ' <span class="mut">(procena)</span>' : ""}${p.izm ? ' <span class="tag">izmenjeno</span>' : ""}</span><input type="number" class="qin" inputmode="numeric" min="0" step="any" data-act="price" data-id="${id}" value="${p.c}" aria-label="Cena ${esc(I[id].n)}"><span class="mut" style="width:52px">din/${p.po}</span></li>`; }).join("");
  return `<h2>Kupovina</h2>
  <div class="row" style="margin-bottom:10px"><div class="seg">${[[1, "Danas"], [3, "3 dana"], [7, "Nedelja + meal prep"]].map(([v, l]) => `<button data-act="range" data-v="${v}" aria-pressed="${shopRange === v}">${l}</button>`).join("")}</div></div>
  <p class="mut">Spisak pravi aplikacija od izabranih obroka i onoga što već imamo u ostavi. Kad štikliraš, namirnica se dodaje u ostavu.</p>
  ${L.length ? `<div class="box row"><b class="sp">Procena za ovaj spisak</b><span class="big" style="font-size:22px">~${din(tot)}</span></div>` : ""}
  <div class="box">${L.length ? `<ul class="list">${rows}</ul>` : '<p class="empty">Sve što treba već imamo kod kuće.</p>'}</div>
  <h3>Budžet za hranu</h3>
  <div class="box"><ul class="list">
  <li><span class="sp">Plan za narednih 7 dana + meal prep<div class="mut">sve namirnice, bez obzira šta je u ostavi</div></span><b class="qty">~${din(wk)}</b></li>
  <li><span class="sp">Prosečan dan za vas dvoje<div class="mut">doručak, ručak i večera iz aplikacije, po jedna porcija za svakog</div></span><b class="qty">~${din(ad)}</b></li>
  <li><span class="sp">Okvirno nedeljno / mesečno</span><b class="qty">~${din(ad * 7)} / ~${din(ad * 30)}</b></li></ul>
  <p class="mut" style="margin:8px 0 0">Cene su uobičajene cene iz više radnji (Maxi, Univerexport, Idea, Lidl i druge) sa Cenoteke (${esc(CD)}), okvirno. Za začine se računa ${Z} din po receptu. Pakovanja se kupuju cela, pa prva kupovina ume da bude skuplja.</p></div>
  <details class="box" id="pricebox" ${priceOpen ? "open" : ""}><summary><b>Izmeni cene namirnica</b> <span class="mut">(važi za oboje)</span></summary><ul class="list">${priceRows}</ul>${Object.keys(ov).length ? '<button class="btn ghost sm" data-act="pricereset" style="margin-top:8px">Vrati sve cene sa Cenoteke</button>' : ""}</details>
  <h3>Dodatno za kupiti</h3>
  <div class="box"><form class="row" id="exform"><input type="text" id="exin" class="sp" placeholder="npr. deterdžent, kafa"><button class="btn">Dodaj</button></form>
  ${ex.length ? `<ul class="list">${ex.map((e) => `<li class="${e.done ? "done" : ""}"><input type="checkbox" data-act="exdone" data-id="${e.id}" ${e.done ? "checked" : ""} aria-label="Kupljeno"><span class="n sp">${esc(e.t)}</span><button class="btn ghost sm" data-act="exdel" data-id="${e.id}" aria-label="Obriši">✕</button></li>`).join("")}</ul>` : ""}</div>`;
}

// OSTAVA
function vOstava() {
  const p = pantry();
  const ids = Object.keys(p).filter((id) => I[id] && (unit(id) === "zacin" ? p[id] : p[id] > 0)).sort((a, b) => Object.keys(G).indexOf(I[a].g) - Object.keys(G).indexOf(I[b].g) || I[a].n.localeCompare(I[b].n, "sr"));
  let lastG = "";
  const rows = ids.map((id) => { const g = I[id].g; const h = g !== lastG ? `<li class="grp">${G[g]}</li>` : ""; lastG = g; const u = unit(id);
    return h + `<li><span class="n sp">${esc(I[id].n)}</span>${u === "zacin" ? '<span class="tag ok">imamo</span>' : `<input type="number" class="qin" inputmode="decimal" min="0" step="any" data-act="pq" data-id="${id}" value="${Math.round(p[id] * 100) / 100}" aria-label="Količina ${esc(I[id].n)}"><span class="mut">${u}</span>`}<button class="btn ghost sm" data-act="pdel" data-id="${id}" aria-label="Nemamo više">✕</button></li>`; }).join("");
  const opts = Object.entries(I).sort((a, b) => a[1].n.localeCompare(b[1].n, "sr")).map(([id, i]) => `<option value="${id}">${esc(i.n)} (${i.u === "zacin" ? "začin" : i.u})</option>`).join("");
  return `<h2>Ostava</h2><p class="mut">Šta imamo kod kuće. Kad označiš obrok kao skuvan, sastojci se sami skidaju odavde.</p>
  <div class="box"><form class="row" id="pform"><select id="pid" class="sp" aria-label="Namirnica">${opts}</select><input type="number" id="pqty" class="qin" inputmode="decimal" min="0" step="any" placeholder="količina" aria-label="Količina"><button class="btn">Dodaj</button></form><p class="mut" style="margin:6px 0 0">Za "kom" upiši broj komada (npr. 10 jaja). Za začine količina nije bitna.</p></div>
  <div class="box">${ids.length ? `<ul class="list">${rows}</ul>` : '<p class="empty">Ostava je prazna. Dodaj šta imaš ili štikliraj stvari na spisku za kupovinu.</p>'}</div>`;
}

// MEAL PREP
function vPrep() {
  const b = prep(), fr = fridge();
  const tot = b.filter((x) => !x.done).reduce((a, x) => a + x.por, 0);
  return `<h2>Meal prep za nedelju</h2><p class="mut">Izaberi šta kuvaš za vikend i koliko porcija. Za oboje, 5 dana, ručak i večera to je 20 porcija. Sastojci idu na spisak "Nedelja + meal prep", a skuvane porcije u frižider.</p>
  ${b.map((x) => { const r = RB[x.r]; if (!r) return ""; return `<div class="box"><div class="slot">${pic(r, "", 240)}<div class="t"><b>${esc(r.naziv)}</b><span class="mut">${r.kcal} kcal po porciji · ~${din(recipeCost(r, x.por))} za ${x.por} porcija · ${r.mp.cuvanje}</span> ${x.done ? '<span class="tag ok">Skuvano</span>' : ""}</div></div>
  <div class="row" style="margin-top:10px">${x.done ? "" : `<div class="stp"><button data-act="ppor" data-id="${x.id}" data-v="-1" aria-label="Manje">−</button><output>${x.por}</output><button data-act="ppor" data-id="${x.id}" data-v="1" aria-label="Više">+</button></div><span class="mut">porcija</span>`}<span class="sp"></span>
  <button class="btn ghost sm" data-act="open" data-r="${r.id}" data-por="${x.por}">Recept</button>${x.done ? "" : `<button class="btn sm" data-act="cookprep" data-id="${x.id}">Skuvano</button>`}<button class="btn ghost sm" data-act="pdelb" data-id="${x.id}" aria-label="Ukloni">✕</button></div></div>`; }).join("")}
  <div class="row"><button class="btn" data-act="pickprep">Dodaj recept</button>${tot ? `<span class="mut">${tot} porcija ukupno · ~${din(prepCost())}</span>` : ""}<span class="sp"></span>${b.some((x) => x.done) ? '<button class="btn ghost sm" data-act="prepclear">Očisti skuvano</button>' : ""}</div>
  <h3>U frižideru</h3>${fr.length ? fr.map(fridgeRow).join("") : '<p class="empty">Frižider je prazan.</p>'}`;
}

// KALORIJE
function dayTotal(d, pid) { return logOf(monthKey(d)).filter((e) => e.d === d && e.p === pid).reduce((a, e) => a + e.kcal, 0); }
function vKalorije() {
  const ps = people();
  if (!calP || !ps.find((p) => p.id === calP)) calP = me() || ps[0].id;
  const P = ps.find((p) => p.id === calP), t = today();
  const head = `<h2>Kalorije</h2><div class="row" style="margin-bottom:10px"><div class="seg">${ps.map((p) => `<button data-act="calp" data-id="${p.id}" aria-pressed="${p.id === calP}">${esc(p.ime)}</button>`).join("")}</div><span class="sp"></span><div class="seg">${[["dan", "Dan"], ["ned", "Nedelja"], ["mes", "Mesec"]].map(([k, l]) => `<button data-act="calv" data-v="${k}" aria-pressed="${calView === k}">${l}</button>`).join("")}</div></div>`;
  const goal = `<div class="box row"><label for="goal" class="sp"><b>Dnevni cilj za ${esc(P.ime)}</b><div class="mut">Menja se kad god želiš.</div></label><input type="number" id="goal" class="qin" inputmode="numeric" min="800" max="6000" step="50" value="${P.cilj}"><span class="mut">kcal</span></div>
  <div class="box row"><label for="pname" class="sp"><b>Ime</b></label><input type="text" id="pname" value="${esc(P.ime)}" style="width:160px"></div>`;
  if (calView === "dan") {
    const L = logOf(monthKey(selDay)).filter((e) => e.d === selDay && e.p === calP);
    const sum = L.reduce((a, e) => a + e.kcal, 0), pr = L.reduce((a, e) => a + (e.pr || 0), 0);
    const pct = Math.min(100, (sum / P.cilj) * 100);
    return head + `<div class="box"><div class="row"><div class="sp"><div class="mut">${dayLabel(selDay)}</div><span class="big">${sum}</span> <span class="mut">/ ${P.cilj} kcal</span></div><div class="row"><button class="btn ghost sm" data-act="cday" data-v="-1" aria-label="Prethodni dan">‹</button><button class="btn ghost sm" data-act="cday" data-v="1" aria-label="Sledeći dan">›</button></div></div>
    <div class="prog"><i class="${sum > P.cilj ? "over" : ""}" style="width:${pct}%"></i></div><div class="mut">${sum > P.cilj ? `${sum - P.cilj} kcal preko cilja` : `Ostalo još ${P.cilj - sum} kcal`} · ${pr} g proteina</div></div>
    <div class="box">${L.length ? `<ul class="list">${L.map((e) => `<li><span class="n sp">${esc(e.n)}</span><span class="qty">${e.kcal} kcal</span><button class="btn ghost sm" data-act="ldel" data-id="${e.id}" aria-label="Obriši">✕</button></li>`).join("")}</ul>` : '<p class="empty">Ništa upisano za ovaj dan. Obroci se upisuju sami kad kliknete "Jedemo".</p>'}
    <form class="row" id="lform" style="margin-top:10px"><input type="text" id="ln" class="sp" placeholder="Nešto drugo (npr. jabuka, kafa)"><input type="number" id="lk" class="qin" inputmode="numeric" min="0" placeholder="kcal" aria-label="Kalorije"><button class="btn">Dodaj</button></form></div>` + goal;
  }
  if (calView === "ned") {
    const days = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
    const vals = days.map((d) => dayTotal(d, calP));
    const max = Math.max(P.cilj * 1.25, ...vals);
    const hit = vals.filter((v) => v > 0 && v <= P.cilj).length;
    const avg = Math.round(vals.reduce((a, b) => a + b, 0) / (vals.filter((v) => v).length || 1));
    return head + `<div class="box"><div><span class="big">${hit}/7</span> <span class="mut">dana u okviru cilja · prosek ${avg} kcal</span></div>
    <div class="bars"><div class="goal" style="bottom:${18 + (P.cilj / max) * 132}px"></div>${days.map((d, i) => `<div class="b"><i class="${vals[i] && vals[i] <= P.cilj ? "ok" : ""}" style="height:${(vals[i] / max) * 132}px"></i>${DANI[parse(d).getDay()]}</div>`).join("")}</div>
    <p class="mut">Zeleno: u okviru cilja. Crveno: preko cilja. Isprekidana linija je cilj od ${P.cilj} kcal.</p></div>` + goal;
  }
  const d0 = parse(t); const first = new Date(d0.getFullYear(), d0.getMonth(), 1); const n = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate();
  const off = (first.getDay() + 6) % 7;
  let ok = 0, over = 0;
  const cells = Array.from({ length: n }, (_, i) => { const d = ds(new Date(d0.getFullYear(), d0.getMonth(), i + 1)); const v = dayTotal(d, calP); const c = !v ? "" : v <= P.cilj ? "ok" : "over"; if (c === "ok") ok++; if (c === "over") over++; return `<div class="${c}" title="${v} kcal">${i + 1}</div>`; });
  return head + `<div class="box"><b>${MESECI[d0.getMonth()]} ${d0.getFullYear()}</b><div class="mut" style="margin-bottom:8px">${ok} dana u okviru cilja, ${over} preko</div>
  <div class="cal">${["P", "U", "S", "Č", "P", "S", "N"].map((x) => `<div class="h">${x}</div>`).join("")}${"<div class='h'></div>".repeat(off)}${cells.join("")}</div></div>` + goal;
}

// ───────── dijalozi ─────────
const dlg = $("#dlg");
function showDlg(html) { dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
let dPor = 2, dR = null;
function openRecipe(rid, por) {
  dR = RB[rid]; dPor = por || (dR.kat === "domaca" || dR.kat === "uzina" ? dR.porcije : 2); drawRecipe();
}
function drawRecipe() {
  const r = dR;
  showDlg(`<div class="dh">${pic(r, "", 800)}<button class="x" data-act="close" aria-label="Zatvori">✕</button></div><div class="db">
  <h2>${esc(r.naziv)}</h2><div>${esc(r.opis)}</div>
  <div class="macro"><div><b>${r.kcal}</b><span>kcal/porcija</span></div><div><b>${r.p} g</b><span>proteini</span></div><div><b>${r.uh} g</b><span>ugl. hidrati</span></div><div><b>${r.m} g</b><span>masti</span></div></div>
  <div class="row"><div class="stp"><button data-act="dpor" data-v="-1" aria-label="Manje porcija">−</button><output>${dPor}</output><button data-act="dpor" data-v="1" aria-label="Više porcija">+</button></div><span class="mut">porcija · ${r.vreme} min</span></div>
  <div class="box row" style="margin-top:12px"><div class="sp"><b>Cena namirnica: ~${din(recipeCost(r, dPor))}</b><div class="mut">~${din(recipeCost(r, dPor) / dPor)} po porciji · cene sa Cenoteke, okvirno</div></div></div>
  <div class="row" style="margin:12px 0"><button class="btn" data-act="toplan">Dodaj u plan</button><button class="btn sec" data-act="toprep">Dodaj u meal prep</button></div>
  <h3>Sastojci</h3><ul class="list">${scaled(r, dPor).map(([id, q, nap]) => `<li><span class="sp">${esc(I[id].n)}${nap ? ` <span class="mut">(${esc(nap)})</span>` : ""}</span><span class="qty">${esc(fmtQ(id, q))}</span><span class="mut pc">${typeof q === "number" && PR[id] ? "~" + din(costQ(id, q)) : ""}</span></li>`).join("")}</ul>
  <h3>Priprema</h3><ol>${r.koraci.map((k) => `<li>${esc(k)}</li>`).join("")}</ol>
  <h3>Čuvanje</h3><p>${esc(r.mp.cuvanje)} ${esc(r.mp.saveti || "")}</p>
  <p class="mut">Izvor: <a href="${esc(r.izvor.url)}" target="_blank" rel="noopener">${esc(r.izvor.naziv)}</a>${r.foto?.strana ? ` · Foto: <a href="${esc(r.foto.strana)}" target="_blank" rel="noopener">${esc(r.foto.autor)}, ${esc(r.foto.licenca)}</a>` : ""}</p></div>`);
}
let pickCtx = null;
function picker(ctx) {
  pickCtx = ctx;
  const kats = ctx.slot ? slotKats[ctx.slot] : ["rucak", "vecera", "dorucak", "domaca", "uzina"];
  const L = R.filter((r) => kats.includes(r.kat)).sort((a, b) => kats.indexOf(a.kat) - kats.indexOf(b.kat));
  showDlg(`<div class="db"><div class="row"><h2 class="sp" style="margin:0">${ctx.slot ? `${SLOTS.find((s) => s[0] === ctx.slot)[1]} · ${dayLabel(ctx.d)}` : "Dodaj u meal prep"}</h2><button class="btn ghost sm" data-act="close" aria-label="Zatvori">✕</button></div>
  <div class="grid" style="margin-top:12px">${L.map((r) => `<button class="card" data-act="choose" data-r="${r.id}">${pic(r)}<div class="cb"><b>${esc(r.naziv)}</b><div class="row"><span class="tag">${r.kcal} kcal</span><span>${r.vreme} min</span></div></div></button>`).join("")}</div></div>`);
}
function whoEats(fid, title, d) {
  const ps = people(), f = fridge().find((x) => x.id === fid);
  if (!f) return;
  showDlg(`<div class="db"><h2>${esc(title)}</h2><p class="mut">Ko jede? Svakom se upisuje jedna porcija (${RB[f.r].kcal} kcal). Ostaje ${f.left} ${f.left === 1 ? "porcija" : "porcija"}.</p>
  <form id="eatform">${ps.map((p) => `<label class="ck"><input type="checkbox" name="p" value="${p.id}" checked> ${esc(p.ime)}</label>`).join("")}
  <input type="hidden" id="eatf" value="${fid}"><input type="hidden" id="eatd" value="${d || today()}">
  <div class="row" style="margin-top:12px"><button class="btn">Upiši</button><button type="button" class="btn ghost" data-act="close">Niko sada</button></div></form></div>`);
}
function chooseMe() {
  showDlg(`<div class="db"><h2>Ko koristi ovaj telefon?</h2><p class="mut">Ovo pamti samo ovaj telefon, da bi kalorije otvarale tvoj profil.</p>
  <div class="row">${people().map((p) => `<button class="btn" data-act="setme" data-id="${p.id}">${esc(p.ime)}</button>`).join("")}</div></div>`);
}

let toastT;
function toast(msg) { document.querySelector(".toast")?.remove(); const t = Object.assign(document.createElement("div"), { className: "toast", textContent: msg }); document.body.append(t); clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 3200); }

// ───────── događaji ─────────
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act],[data-tab]");
  if (!b) { if (e.target === dlg) dlg.close(); return; }
  if (b.dataset.tab) { view = b.dataset.tab; if (dlg.open) dlg.close(); render(); scrollTo(0, 0); return; }
  const a = b.dataset.act, D = b.dataset;
  const P = planOf(selDay);
  switch (a) {
    case "day": selDay = D.d; break;
    case "pick": return picker({ slot: D.slot, d: selDay });
    case "pickprep": return picker({ prep: true });
    case "choose":
      if (pickCtx.slot) setPlan(pickCtx.d, pickCtx.slot, { r: D.r, por: 2 });
      else S.set("prep", [...prep(), { id: uid(), r: D.r, por: 10 }]);
      dlg.close(); toast(pickCtx.slot ? "Dodato u plan" : "Dodato u meal prep"); break;
    case "por": { const s = { ...P[D.slot] }; s.por = Math.max(1, s.por + +D.v); setPlan(selDay, D.slot, s); break; }
    case "unslot": setPlan(selDay, D.slot, null); break;
    case "cookslot": { const s = { ...P[D.slot] }; const fid = cook(s.r, s.por); s.done = true; s.fid = fid; setPlan(selDay, D.slot, s); render(); return whoEats(fid, "Prijatno!", selDay); }
    case "eat": return whoEats(D.f, RB[fridge().find((x) => x.id === D.f)?.r]?.naziv || "");
    case "unfridge": S.set("fridge", fridge().filter((x) => x.id !== D.f)); break;
    case "open": return openRecipe(D.r, +D.por || 0);
    case "close": dlg.close(); return;
    case "dpor": dPor = Math.max(1, Math.min(40, dPor + +D.v)); return drawRecipe();
    case "toplan": return pickSlotFor(dR.id);
    case "toprep": S.set("prep", [...prep(), { id: uid(), r: dR.id, por: Math.max(dPor, 4) }]); dlg.close(); toast("Dodato u meal prep"); break;
    case "putslot": setPlan(D.d, D.slot, { r: D.r, por: +D.por }); dlg.close(); selDay = D.d; toast(`Dodato: ${dayLabel(D.d)}`); break;
    case "kat": recKat = D.k; break;
    case "range": shopRange = +D.v; break;
    case "buy": {
      const p = structuredClone(pantry());
      p[D.id] = D.q ? (p[D.id] || 0) + +D.q : 1;
      S.set("pantry", p); toast(`${I[D.id].n} je u ostavi`); break;
    }
    case "exdone": S.set("shop", extra().map((x) => (x.id === D.id ? { ...x, done: !x.done } : x))); break;
    case "exdel": S.set("shop", extra().filter((x) => x.id !== D.id)); break;
    case "pdel": { const p = structuredClone(pantry()); delete p[D.id]; S.set("pantry", p); break; }
    case "ppor": S.set("prep", prep().map((x) => (x.id === D.id ? { ...x, por: Math.max(1, x.por + +D.v) } : x))); break;
    case "cookprep": { const x = prep().find((y) => y.id === D.id); cook(x.r, x.por); S.set("prep", prep().map((y) => (y.id === D.id ? { ...y, done: true } : y))); break; }
    case "pdelb": S.set("prep", prep().filter((x) => x.id !== D.id)); break;
    case "prepclear": S.set("prep", prep().filter((x) => !x.done)); break;
    case "pricereset": S.set("prices", {}); toast("Cene vraćene na Cenoteka cene"); break;
    case "calp": calP = D.id; break;
    case "calv": calView = D.v; break;
    case "cday": selDay = addDays(selDay, +D.v); break;
    case "ldel": delLog(selDay, D.id); break;
    case "setme": setMe(D.id); calP = D.id; dlg.close(); break;
  }
  render();
});
function pickSlotFor(rid) {
  const t = today();
  const days = Array.from({ length: 8 }, (_, i) => addDays(t, i));
  const kat = RB[rid].kat;
  const slots = SLOTS.filter(([k]) => slotKats[k].includes(kat));
  showDlg(`<div class="db"><div class="row"><h2 class="sp" style="margin:0">Kada?</h2><button class="btn ghost sm" data-act="close" aria-label="Zatvori">✕</button></div><p class="mut">${esc(RB[rid].naziv)} · ${dPor} porcija</p>
  ${days.map((d) => `<div class="box row"><b class="sp">${dayLabel(d)}</b>${slots.map(([k, l]) => `<button class="btn ${planOf(d)[k] ? "ghost" : "sec"} sm" data-act="putslot" data-d="${d}" data-slot="${k}" data-r="${rid}" data-por="${dPor}">${l}${planOf(d)[k] ? " (zameni)" : ""}</button>`).join("")}</div>`).join("")}</div>`);
}
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.id === "exform") { const v = $("#exin").value.trim(); if (v) S.set("shop", [...extra(), { id: uid(), t: v, done: false }]); }
  if (f.id === "pform") { const id = $("#pid").value, q = parseFloat($("#pqty").value); const p = structuredClone(pantry()); p[id] = unit(id) === "zacin" ? 1 : (p[id] || 0) + (isNaN(q) ? (unit(id) === "kom" ? 1 : 100) : q); S.set("pantry", p); toast(`${I[id].n} dodato`); }
  if (f.id === "lform") { const n = $("#ln").value.trim(), k = parseInt($("#lk").value); if (n && k >= 0) addLog({ id: uid(), d: selDay, p: calP, n, kcal: k, pr: 0 }); }
  if (f.id === "eatform") { const ids = [...f.querySelectorAll("input[name=p]:checked")].map((x) => x.value); eat($("#eatf").value, ids, $("#eatd").value); dlg.close(); if (ids.length) toast("Upisano u kalorije"); }
  render();
});
document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.dataset.act === "pq") { const p = structuredClone(pantry()); const v = parseFloat(t.value); if (!isNaN(v)) { p[t.dataset.id] = Math.max(0, v); S.set("pantry", p); } }
  if (t.dataset.act === "price") { const v = parseFloat(t.value); if (v >= 0) { const o = { ...priceOver() }; if (v === PR[t.dataset.id][0]) delete o[t.dataset.id]; else o[t.dataset.id] = v; S.set("prices", o); toast(`Cena sačuvana: ${I[t.dataset.id].n}`); const y = scrollY; render(); scrollTo(0, y); } }
  if (t.id === "goal") { const v = parseInt(t.value); if (v >= 500) { const s = structuredClone(settings()); s.people.find((p) => p.id === calP).cilj = v; S.set("settings", s); render(); } }
  if (t.id === "pname") { const v = t.value.trim(); if (v) { const s = structuredClone(settings()); s.people.find((p) => p.id === calP).ime = v; S.set("settings", s); render(); } }
});
document.addEventListener("input", (e) => { if (e.target.id === "recq") { recQ = e.target.value; const pos = e.target.selectionStart; render(); const i = $("#recq"); i.focus(); i.setSelectionRange(pos, pos); } });
$("#who").addEventListener("click", chooseMe);

S.onChange(() => { const a = document.activeElement; if (a && /INPUT|SELECT|TEXTAREA/.test(a.tagName) && $("#main").contains(a)) return; render(); });

// ───────── start ─────────
(async () => {
  await S.init(window.CONFIG);
  watchAll();
  render();
  if (!me()) chooseMe();
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
