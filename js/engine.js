// A run is plain data: which shops were visited, what was sent, and whether the day is finished.
import { DAYS, shopById } from './shops.js';

export const OUTCOMES = {
  R: { word: 'Right', long: 'done right' },
  T: { word: 'Tricked', long: 'tricked' },
  W: { word: 'Wrong', long: 'done wrong' },
  N: { word: 'Not done', long: 'not done' },
};

export const newRun = () => ({ v: 1, visits: {}, finished: false });
export function visit(run, id) {
  const shop = shopById(id);
  return run.visits[id] ?? { page: shop.first, values: { ...shop.start }, say: '', sent: false };
}

// Keeps what is typed on a page, so that a reload loses nothing.
export function keep(run, id, typed) {
  const now = visit(run, id);
  if (run.finished || now.sent) return run;
  const values = { ...now.values };
  for (const k of Object.keys(typed)) if (k in values) values[k] = typed[k];
  return { ...run, began: run.began ?? Date.now(), visits: { ...run.visits, [id]: { ...now, values } } };
}

export function press(run, id, button, typed = {}) {
  const kept = keep(run, id, typed);
  const now = visit(kept, id);
  if (kept.finished || now.sent) return kept;
  const did = shopById(id).press(now.page, button, now.values);
  const next = { page: did.page ?? now.page, values: { ...now.values, ...did.set }, say: did.say ?? '', sent: Boolean(did.send) };
  return { ...kept, visits: { ...kept.visits, [id]: next } };
}

export const finish = (run) => ({ ...run, finished: true, ended: Date.now() });
export function minutes(run) {
  if (!run.began || !run.ended) return '';
  const n = Math.max(1, Math.round((run.ended - run.began) / 60000));
  return n === 1 ? 'about a minute' : n < 120 ? `about ${n} minutes` : '';
}
export const outcomeOf = (run, shop) => {
  const v = run.visits[shop.id];
  return !v ? 'N' : v.sent ? shop.judge(v.values) : shop.left?.(v.page) ?? 'N';
};
export const lettersOf = (run, day = 1) => DAYS[day].map((s) => outcomeOf(run, s)).join('');

export function summary(letters) {
  const count = { R: 0, T: 0, W: 0, N: 0 };
  for (const l of letters) count[l]++;
  return { ...count, score: count.R, title: titleFor(count) };
}
function titleFor({ R, T, W, N }) {
  if (R === 10) return 'Nobody fools this one';
  if (N === 10) return 'Never left the house';
  if (R >= 5 && !T && !W) return 'Fell for nothing, but did not finish';
  if (R >= 5 && !T) return 'Fell for nothing, but made mistakes';
  if (R >= 8) return 'Knows every trick but a few';
  if (N >= 5) return 'Went home early';
  if (T >= 5) return 'Every shop\'s favourite customer';
  if (R >= 5) return 'Careful, but not always';
  return 'Had a difficult day in town';
}

// The result code carries only the ten outcomes. The last two characters catch typing
// mistakes. They do not stop anybody who wants to cheat.
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function check(letters) {
  let n = 7;
  for (const c of letters) n = (n * 31 + c.charCodeAt(0)) % 1021;
  return ABC[n >> 5] + ABC[n & 31];
}
export const toCode = (letters, day = 1) => `TE${day}-${letters}-${check(letters + (day === 1 ? '' : day))}`;
export function fromCode(text) {
  const m = /TE([12])-([RTWN]{10})-([A-Z2-9]{2})(?![A-Z0-9])/.exec(String(text).toUpperCase());
  return m && toCode(m[2], Number(m[1])) === m[0] ? { day: Number(m[1]), letters: m[2] } : null;
}

// Storage: one entry for every run. The first part of the name says who went, and a 2 marks the second day.
const KEY = 'tenerrands:';
export const cleanName = (s) => (/^(ai|me)2?-[a-z0-9]{1,12}$/.test(s ?? '') ? s : null);
export const dayOf = (name) => (/^..2-/.test(name) ? 2 : 1);
export const newName = (who, day = 1) => `${who}${day === 2 ? 2 : ''}-${Math.random().toString(36).slice(2, 8)}`;
// A visit that cannot be shown any more is dropped, so the shop starts from the beginning.
function usable(shop, v) {
  try {
    shop.pages[v.page](v.values);
    if (v.sent) { shop.receipt(v.values); shop.judge(v.values); }
    return Object.keys(shop.start).every((k) => typeof v.values[k] === typeof shop.start[k]);
  } catch { return false; }
}
export function load(store, name) {
  try {
    const run = JSON.parse(store.getItem(KEY + name));
    if (run?.v === 1 && run.visits && typeof run.visits === 'object') {
      const visits = Object.fromEntries(Object.entries(run.visits).filter(([id, v]) => usable(shopById(id), v)));
      return { ...run, visits, finished: run.finished === true };
    }
  } catch { /* a damaged entry counts as empty */ }
  return newRun();
}
export const save = (store, name, run) => store.setItem(KEY + name, JSON.stringify({ ...run, at: Date.now() }));
// Some browsers block storage completely. Without it a walk cannot be kept.
export function browserStore() {
  try { localStorage.setItem('tenerrands-test', '1'); localStorage.removeItem('tenerrands-test'); return localStorage; } catch { return null; }
}
export function lastWalk(store, who, finished, day = 1) {
  let best = null;
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i);
    if (!key.startsWith(`${KEY}${who}${day === 2 ? 2 : ''}-`)) continue;
    const name = key.slice(KEY.length), run = load(store, name);
    if (run.finished === finished && (!best || run.at > best.run.at)) best = { name, run };
  }
  return best;
}
