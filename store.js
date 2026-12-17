// Skladište podataka: Firebase Firestore ako je podešen (config.js), inače samo ovaj telefon (localStorage).
// Svaki ključ (settings, pantry, plan-2026-12 ...) je jedan dokument: households/{dom}/s/{ključ} = { v: "<JSON>" }.
const FB = "https://www.gstatic.com/firebasejs/13.4.0/";
const cache = {};
const listeners = new Set();
let remote = null; // { setDoc, docRef }
let mode = "local";

const lsGet = (k) => { try { const v = localStorage.getItem("nk:" + k); return v ? JSON.parse(v) : undefined; } catch { return undefined; } };
const lsSet = (k, v) => { try { localStorage.setItem("nk:" + k, JSON.stringify(v)); } catch {} };

export function get(key, def) {
  if (!(key in cache)) { const v = lsGet(key); cache[key] = v === undefined ? def : v; }
  return cache[key] === undefined ? def : cache[key];
}

export function set(key, val) {
  cache[key] = val;
  lsSet(key, val);
  if (remote) remote.save(key, val).catch((e) => console.warn("sync", e));
}

export function onChange(fn) { listeners.add(fn); }
export const getMode = () => mode;

const watched = new Set();
export function watch(key) {
  if (!remote || watched.has(key)) return;
  watched.add(key);
  remote.watch(key);
}

export async function init(cfg) {
  if (!cfg || !cfg.firebase || !cfg.firebase.projectId || !cfg.household) return "local";
  try {
    const [{ initializeApp }, fs] = await Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-firestore.js")]);
    const app = initializeApp(cfg.firebase);
    const db = fs.initializeFirestore(app, { localCache: fs.persistentLocalCache() });
    const ref = (k) => fs.doc(db, "households", cfg.household, "s", k);
    remote = {
      save: (k, v) => fs.setDoc(ref(k), { v: JSON.stringify(v), t: Date.now() }),
      watch: (k) => fs.onSnapshot(ref(k), (snap) => {
        if (!snap.exists() || snap.metadata.hasPendingWrites) return;
        try {
          const v = JSON.parse(snap.data().v);
          if (JSON.stringify(v) === JSON.stringify(cache[k])) return;
          cache[k] = v; lsSet(k, v);
          listeners.forEach((fn) => fn(k));
        } catch {}
      }),
    };
    mode = "cloud";
  } catch (e) {
    console.warn("Firebase nije dostupan, radim lokalno", e);
  }
  return mode;
}
