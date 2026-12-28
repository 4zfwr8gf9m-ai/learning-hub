/* Learning hub: shared by every page. Adds the bar back to the hub, and keeps progress in step across devices.
   Progress lives in this browser. If sync is on, each saved item is also a file in one unlisted gist on the owner's GitHub account. */
(() => {
'use strict';
/* Never run inside another site's page, where someone could lay a fake screen over the sync settings */
if (window.top !== window.self) { document.documentElement.style.display = 'none'; return; }
const BASE = new URL('.', document.currentScript.src), PAGE = document.documentElement.dataset.page, HUB = PAGE === 'hub';
const API = 'https://api.github.com', PRE = 'learning-hub.', MARK = PRE + 'json';
const KEYS = ['vdj-state-v1', 'tlOff', 'tlAll', 'tlScore', 'tlExam', 'geoProgress', 'emLesson', 'emChecks', 'fst', 'fstHist', 'peLearn', 'flagQuiz', 'motLearn', 'govLearn', 'mathSci', 'hubLast'];
/* items each page keeps in memory while it is open */
const OWN = {french: ['vdj-state-v1'], history: ['tlOff', 'tlAll', 'tlScore', 'tlExam'], geography: ['geoProgress'], machines: ['emLesson', 'emChecks'], finance: ['fst', 'fstHist'], power: ['peLearn'], flags: ['flagQuiz'], motors: ['motLearn'], politics: ['govLearn'], school: ['mathSci']}[PAGE] || [];
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } };
const parse = s => { try { return JSON.parse(s); } catch { return null; } };

/* ---- merging, used only when both devices changed the same item since they last met. a = this device, b = the other ---- */
const union = (a, b) => ({...b, ...a});
/* pages built on the lesson engine (power, motors, politics, school) */
const lessons = (a, b) => {
  /* the place in the lessons comes from the copy used last, but never from one with nothing done yet */
  const did = x => Object.keys(x.a || {}).length + Object.keys(x.seen || {}).length > 0;
  const n = did(a) !== did(b) ? (did(a) ? a : b) : (b.u || 0) > (a.u || 0) ? b : a, q = {...a.a}; for (const k in b.a || {}) if (!q[k] || b.a[k][1] > q[k][1]) q[k] = b.a[k];
  const t = new Map([...(a.finals || []), ...(b.finals || [])].map(x => [x.t, x]));
  return {...n, a: q, seen: {...b.seen, ...a.seen}, finals: [...t.values()].sort((x, y) => x.t - y.t).slice(-30)};
};
const MERGE = {
  'vdj-state-v1': (a, b) => (b.updatedAt || 0) > (a.updatedAt || 0) ? b : a,
  tlScore: (a, b) => (b.total || 0) > (a.total || 0) ? b : a,
  tlExam: union, emChecks: union,
  fstHist: (a, b) => { const o = {...b}; for (const k in a) if (!o[k] || a[k].n >= o[k].n) o[k] = a[k]; return o; },
  peLearn: lessons, motLearn: lessons, govLearn: lessons, mathSci: lessons,
  flagQuiz: (a, b) => {
    const f = {...a.f}; for (const k in b.f || {}) if (!f[k] || b.f[k].t > f[k].t) f[k] = b.f[k];
    const t = new Map([...(a.rounds || []), ...(b.rounds || [])].map(x => [x.t, x]));
    const sess = !a.sess ? b.sess : !b.sess ? a.sess : (b.sess.u || 0) > (a.sess.u || 0) ? b.sess : a.sess;
    return {v: 1, f, rounds: [...t.values()].sort((x, y) => x.t - y.t).slice(-100), sess: sess || null};
  },
  geoProgress: (a, b) => {
    const c = {...a.c}; for (const k in b.c || {}) if (!c[k] || b.c[k].t > c[k].t) c[k] = b.c[k];
    const t = new Map([...(a.tests || []), ...(b.tests || [])].map(x => [x.t, x]));
    const at = s => s.ph === 'learn' && !s.i ? 0 : s.u || 0; /* a lesson nobody has started yet never wins */
    const sess = !a.sess ? b.sess : !b.sess ? a.sess : at(b.sess) > at(a.sess) ? b.sess : a.sess;
    return {v: 1, c, tests: [...t.values()].sort((x, y) => x.t - y.t).slice(-100), sess: sess || null};
  },
};
function merge(k, a, b) {
  if (a === b) return a;
  const x = parse(a), y = parse(b), ok = v => v && typeof v === 'object' && !Array.isArray(v);
  if (!MERGE[k] || !ok(x) || !ok(y)) return ok(y) && !ok(x) && MERGE[k] ? b : a;
  const m = MERGE[k](x, y); return m === x ? a : m === y ? b : JSON.stringify(m);
}

/* ---- sync ---- */
let tok = get('hubToken'), gist = get('hubGist'), state = tok ? 'wait' : 'off', busy = null, touched = false, pending = false;
/* base: what each item looked like when this device and the gist last agreed */
let base = parse(get('hubBase')) || {};
const digest = s => { if (s == null) return ''; let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return s.length + ':' + h; };
const snap = () => KEYS.map(k => digest(get(k))).join();
/* Is it safe to swap in newer progress and reload? Yes if the page is unused since it was opened or came back to the front,
   or if it was only scrolled in the first seconds. Otherwise the lesson is in use, so the person is asked first. */
let shown = Date.now(), mark = null;
const own = () => OWN.map(k => digest(get(k))).join();
const free = () => !touched || Date.now() - shown < 10000 && mark !== null && own() === mark;
const back = () => { shown = Date.now(); touched = false; mark = own(); };
let retry = 0, when = 0; /* no requests before retry; when = last good sync */
let wide = false; /* the key can do more on GitHub than save progress */
let seen = null; /* this device's items at the last good sync */
async function api(path, opt = {}) {
  const r = await fetch(API + path, {cache: 'no-store', ...opt, headers: {Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + tok, ...(opt.body ? {'Content-Type': 'application/json'} : {})}});
  const can = r.headers.get('x-oauth-scopes'); if (can) wide = can.split(',').some(s => s.trim() && s.trim() !== 'gist');
  if (!r.ok) {
    /* GitHub also answers 403 when it wants fewer requests. That is a pause, not a bad key. */
    const wait = +r.headers.get('retry-after') || 0, slow = r.status === 429 || r.status === 403 && (wait > 0 || r.headers.get('x-ratelimit-remaining') === '0' || /rate limit/i.test(await r.text().catch(() => '')));
    if (slow) retry = Date.now() + (wait || 60) * 1000;
    throw Object.assign(new Error('GitHub answered ' + r.status), {status: slow ? 429 : r.status});
  }
  return r.json();
}
async function findGist() {
  const all = [];
  for (let p = 1; p < 11; p++) { const l = await api('/gists?per_page=100&page=' + p); all.push(...l.filter(x => x.files && x.files[MARK])); if (l.length < 100) break; }
  /* If two devices ever made one each, both settle on the oldest */
  if (all.length) return all.sort((a, b) => a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : a.id < b.id ? -1 : 1)[0].id;
  return (await api('/gists', {method: 'POST', body: JSON.stringify({description: 'Learning hub progress', public: false, files: {[MARK]: {content: '{"v":1}'}}})})).id;
}
let checked = false;
async function run() {
  if (!gist || HUB && !checked) { const id = await findGist(); checked = true; if (id !== gist) { gist = id; put('hubGist', gist); base = {}; } }
  const g = await api('/gists/' + gist), files = {}, send = {};
  await Promise.all(KEYS.map(async k => { const f = g.files[PRE + k + '.txt']; if (f) files[k] = f.truncated ? await fetch(f.raw_url, {cache: 'no-store'}).then(r => { if (!r.ok) throw new Error('raw'); return r.text(); }) : f.content; }));
  const next = {...base}; let held = false, wrote = false;
  for (const k of KEYS) {
    const mine = get(k), theirs = files[k] ?? null, b = base[k] || '';
    const out = theirs == null ? mine : mine == null ? theirs : digest(mine) === b ? theirs : digest(theirs) === b ? mine : merge(k, mine, theirs);
    if (out != null && out !== theirs) send[PRE + k + '.txt'] = {content: out};
    if (out === mine) { next[k] = digest(out); continue; }
    /* A lesson that is already in use holds its own copy in memory, so do not change storage under it */
    if (OWN.includes(k) && !free()) { held = true; continue; }
    if (put(k, out)) { next[k] = digest(out); if (OWN.includes(k)) wrote = true; }
  }
  const now = snap();
  if (Object.keys(send).length) await api('/gists/' + gist, {method: 'PATCH', body: JSON.stringify({files: send})});
  base = next; put('hubBase', JSON.stringify(base));
  pending = held; seen = now; when = Date.now(); put('hubWhen', String(when));
  if (wrote) location.reload();
}
function sync() {
  if (!tok) return Promise.resolve();
  if (busy) return busy;
  if (Date.now() < retry) { set('fail'); return Promise.resolve(); }
  set('sync');
  return busy = run().then(() => set('ok'), e => {
    if (e.status === 404) { gist = null; put('hubGist', null); set('fail'); }
    else set(e.status === 401 || e.status === 403 ? 'auth' : 'fail');
  }).finally(() => { busy = null; });
}
const TEXT = {off: 'Sync is off on this device', wait: 'Connecting', sync: 'Syncing', ok: 'Synced', fail: 'Not synced yet, saved here', auth: 'Sync needs a new key'};
function set(s) { state = s; document.querySelectorAll('[data-sync]').forEach(e => { e.textContent = pending && s === 'ok' ? 'Load newer progress' : TEXT[s]; e.dataset.sync = s; }); offer(); dispatchEvent(new CustomEvent('hubsync', {detail: s})); }

/* newer progress is waiting: say so where it can be seen, also after scrolling */
function offer() {
  let b = document.getElementById('hubnew');
  if (!pending) { b?.remove(); return; }
  if (b || !document.body) return;
  b = document.createElement('button'); b.id = 'hubnew'; b.type = 'button'; b.textContent = 'Load progress from your other device';
  b.onclick = () => location.reload(); document.body.append(b);
}
for (const t of ['pointerdown', 'keydown']) addEventListener(t, e => { if (!e.target.closest?.('#hubbar,#hubnew')) touched = true; }, true);
let last = 0; const tick = () => { if (tok && !busy && state !== 'auth' && Date.now() - last > (state === 'fail' ? 30000 : 4000) && (snap() !== seen || document.visibilityState === 'visible' && Date.now() - last > 30000)) { last = Date.now(); sync(); } };
setInterval(tick, 2000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { back(); sync(); } else if (tok && !busy && snap() !== seen) sync(); });
addEventListener('pageshow', e => { if (e.persisted) { back(); sync(); } });
addEventListener('load', () => { mark = own(); });
addEventListener('online', sync);

/* ---- for the hub's settings ---- */
window.HubSync = {
  get state() { return state; }, get on() { return !!tok; }, get wide() { return wide; }, get when() { return +get('hubWhen') || 0; }, sync,
  async connect(t) {
    tok = t.trim(); gist = null; base = {}; wide = false;
    try { await api('/gists?per_page=1'); } catch {} /* the sync below reports any failure */
    if (wide) { tok = null; wide = false; set('off'); return 'wide'; }
    await sync(); if (state !== 'ok') { const s = state; tok = null; gist = null; put('hubGist', null); set('off'); return s; }
    put('hubToken', tok); return 'ok';
  },
  disconnect() { tok = gist = null; wide = false; base = {}; ['hubToken', 'hubGist', 'hubBase', 'hubWhen'].forEach(k => put(k, null)); set('off'); },
  dump() { const o = {}; for (const k of KEYS) if (get(k) != null) o[k] = get(k); return JSON.stringify({learningHub: 1, saved: new Date().toISOString(), items: o}); },
  load(text) {
    const o = parse(text); if (!o) return 0;
    const items = o.learningHub ? o.items || {} : o.learned ? {'vdj-state-v1': JSON.stringify(o)} : {}; let n = 0;
    for (const k of KEYS) if (typeof items[k] === 'string') { const m = get(k); if (put(k, m == null ? items[k] : merge(k, m, items[k]))) n++; }
    sync(); return n;
  },
};

/* ---- bar back to the hub. The Home Screen app has no browser back button. ---- */
if (!HUB) {
  const css = document.createElement('style');
  css.textContent = `#hubbar{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px;box-sizing:border-box;padding:0 max(16px,env(safe-area-inset-right,0px)) 0 max(16px,env(safe-area-inset-left,0px));background:#051c2c;color:#fff;font:500 14px/1.2 Inter,-apple-system,system-ui,sans-serif}
#hubbar a{color:#fff;text-decoration:none;display:flex;align-items:center;gap:8px;min-height:44px}#hubbar a::before{content:"";width:8px;height:8px;border:solid #fff;border-width:0 0 2px 2px;transform:rotate(45deg)}
#hubbar button{all:unset;color:#b9c7d6;cursor:pointer;min-height:44px;display:flex;align-items:center;font:400 13px/1.2 Inter,-apple-system,system-ui,sans-serif}#hubbar :focus-visible{outline:2px solid #00a9f4;outline-offset:2px}
#hubnew{all:unset;box-sizing:border-box;position:fixed;z-index:60;top:calc(env(safe-area-inset-top,0px) + 52px);left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 24px);min-height:44px;padding:12px 18px;border-radius:22px;background:#2251ff;color:#fff;font:600 14px/1.3 Inter,-apple-system,system-ui,sans-serif;text-align:center;cursor:pointer;box-shadow:0 4px 16px #051c2c59}#hubnew:focus-visible{outline:3px solid #051c2c;outline-offset:2px}`;
  document.head.append(css);
  const bar = document.createElement('div'); bar.id = 'hubbar';
  bar.innerHTML = `<a href="${BASE.href}">Learning hub</a><button type="button" data-sync="${state}">${TEXT[state]}</button>`;
  bar.querySelector('button').onclick = () => { if (!tok || state === 'auth') location.href = BASE.href + '#sync'; else if (pending) location.reload(); else sync(); };
  document.body.prepend(bar);
}
sync();
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register(new URL('sw.js', BASE)).catch(() => {});
})();
