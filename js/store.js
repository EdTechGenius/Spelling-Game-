// Game state: saved on this iPad only (no accounts, nothing sent anywhere).
// Students can download a backup file and restore it, e.g. on a new iPad.

const KEY = 'spellquests:guest';   // kept from earlier versions so existing progress carries over
const MAX_MISSPELLINGS = 400;

const blank = () => ({
  profile: { name: '', year: null, avatar: null, gems: 0, owned: [] },
  zones: {},            // zoneKey -> { intro, learn, practise, stars, check }
  notebook: {},         // `${zoneKey}|${word}` -> { status, passedAt, masteredAt }
  misspellings: [],     // [{ word, typed, zone, activity, at }] newest last
});

export const store = { state: blank() };

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store.state)); } catch { /* storage unavailable */ }
}

// Progress saved by the old signed-in version lived under 'spellquests:<account id>'.
// Carry the biggest one over the first time, and forget the old sign-in.
function migrateSignedInProgress() {
  try {
    if (localStorage.getItem(KEY)) return;
    let best = null;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (/^spellquests:[0-9a-f-]{36}$/.test(k)) {
        const v = localStorage.getItem(k);
        if (!best || v.length > best.length) best = v;
      }
    }
    if (best) localStorage.setItem(KEY, best);
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (/^sb-.*-auth-token$/.test(k)) localStorage.removeItem(k);
    }
  } catch { /* storage unavailable */ }
}

export function loadGame() {
  migrateSignedInProgress();
  try {
    const raw = localStorage.getItem(KEY);
    store.state = raw ? { ...blank(), ...JSON.parse(raw) } : blank();
  } catch { store.state = blank(); }
  // tidy up fields from the old sign-in version
  delete store.state.classes;
  delete store.state.profile.role;
  store.state.misspellings ||= [];
  return store.state;
}

export const hasStarted = () => !!(store.state.profile.name && store.state.profile.avatar && store.state.profile.year);

// Ask Safari to keep our saved data (helps stop it being cleared when the game isn't used for a while)
export function requestPersistentStorage() {
  try { navigator.storage?.persist?.(); } catch { /* not supported */ }
}

// ───────── Profile ─────────

export function profile() { return store.state.profile; }

export function saveProfile(patch) {
  Object.assign(store.state.profile, patch);
  save();
}

// ───────── Gems & shop ─────────

export function addGems(n) {
  if (n > 0) { store.state.profile.gems += n; save(); }
  return Promise.resolve(store.state.profile.gems);
}

export function buyItem(id, cost) {
  const p = store.state.profile;
  if (p.owned.includes(id)) return Promise.resolve(true);
  if (p.gems < cost) return Promise.resolve(false);
  p.gems -= cost;
  p.owned = [...p.owned, id];
  save();
  return Promise.resolve(true);
}

// ───────── Zone progress ─────────

export function zone(key) {
  return { intro: false, learn: false, practise: 0, stars: 0, check: false, ...(store.state.zones[key] || {}) };
}

export function updateZone(key, patch) {
  const z = { ...zone(key), ...patch };
  if ('stars' in patch) z.stars = Math.max(zone(key).stars, patch.stars);
  store.state.zones[key] = z;
  save();
  return Promise.resolve(z);
}

// ───────── Notebook ─────────

export function notebookEntry(zoneKey, word) { return store.state.notebook[`${zoneKey}|${word}`]; }
export function notebookAll() {
  return Object.entries(store.state.notebook).map(([k, v]) => {
    const i = k.indexOf('|');
    return { zone: k.slice(0, i), word: k.slice(i + 1), ...v };
  });
}

export function setNotebook(zoneKey, word, status) {
  const k = `${zoneKey}|${word}`;
  const prev = store.state.notebook[k] || {};
  // a mastered word stays mastered if it is simply passed again in a Challenge
  if (prev.status === 'mastered' && status === 'pending') return Promise.resolve();
  const now = new Date().toISOString();
  const e = { ...prev, status };
  if (status === 'pending') e.passedAt = now;
  if (status === 'mastered') e.masteredAt = now;
  store.state.notebook[k] = e;
  save();
  return Promise.resolve();
}

// ───────── Misspellings (for the progress report) ─────────

export function logAttempt(zoneKey, word, typed, correct, activity) {
  if (correct || !String(typed || '').trim()) return;
  const list = store.state.misspellings;
  list.push({ word, typed: String(typed).trim().slice(0, 40), zone: zoneKey, activity, at: new Date().toISOString() });
  if (list.length > MAX_MISSPELLINGS) list.splice(0, list.length - MAX_MISSPELLINGS);
  save();
}

export const misspellings = () => store.state.misspellings || [];

// ───────── Backup & restore ─────────

export function backupFile() {
  const data = { app: 'spell-quests', version: 1, savedAt: new Date().toISOString(), state: store.state };
  const name = (store.state.profile.name || 'explorer').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  const date = new Date().toISOString().slice(0, 10);
  return { filename: `spell-quests-${name}-${date}.json`, blob: new Blob([JSON.stringify(data)], { type: 'application/json' }) };
}

export async function restoreFrom(file) {
  const text = await file.text();
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('That file is not a Spell Quests backup.'); }
  if (data?.app !== 'spell-quests' || !data.state?.profile) throw new Error('That file is not a Spell Quests backup.');
  store.state = { ...blank(), ...data.state };
  save();
  loadGame();
  return store.state.profile;
}

export function resetGame() {
  try { localStorage.removeItem(KEY); localStorage.removeItem('spellquests:mode'); } catch { /* ignore */ }
  store.state = blank();
}
