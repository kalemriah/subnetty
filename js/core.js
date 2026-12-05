/* Core: storage, toast, IP math, dates and seeded random numbers, shared state */
const app = document.getElementById('app');
const toastEl = document.getElementById('toast');
let toastT = 0;
const toast = (t, ms) => { toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), ms || 1600); };
/* Storage. With "Save progress on this device" on (the default), everything is kept in
   localStorage. Turning it off wipes everything this game stored on the device, then keeps
   playing from memory only, so closing the tab leaves nothing behind. (Because nothing is
   stored, the next visit starts fresh with saving on again.) */
const PREF_KEYS = ['skin', 'font', 'hints', 'haptics', 'range', 'save', 'allow31', 'wireCoached'];
const isPref = (k) => PREF_KEYS.includes(k) || k.startsWith('seen_');
const mem = {};
let saving = true;
const readDisk = () => { try { return JSON.parse(localStorage.getItem(CONFIG.storageKey) || '{}'); } catch (e) { return {}; } };
const saveOn = () => saving;
const store = {
get() { return saving ? Object.assign({}, readDisk(), mem) : Object.assign({}, mem); },
set(k, v) {
if (!saving) { mem[k] = v; return; }
try { const d = readDisk(); d[k] = v; localStorage.setItem(CONFIG.storageKey, JSON.stringify(d)); } catch (e) { mem[k] = v; }
}
};
function setSaving(on) {
if (!on) {
Object.assign(mem, readDisk());
try { readLog().forEach((e) => memLog.push(e)); localStorage.removeItem(CONFIG.storageKey); localStorage.removeItem(CONFIG.storageKey + '-log'); } catch (e) {}
saving = false;
return;
}
saving = true;
const keep = Object.assign({}, mem);
Object.keys(mem).forEach((k) => delete mem[k]);
Object.keys(keep).forEach((k) => store.set(k, keep[k]));
}
function clearProgress() {
try {
const d = readDisk(), keep = {};
Object.keys(d).forEach((k) => { if (isPref(k)) keep[k] = d[k]; });
localStorage.setItem(CONFIG.storageKey, JSON.stringify(keep));
localStorage.removeItem(CONFIG.storageKey + '-log');
} catch (e) {}
Object.keys(mem).forEach((k) => delete mem[k]);
memLog.length = 0;
}

/* ---------- IP math (plain arithmetic, no 32-bit overflow) ---------- */
const ipInt = (s) => s.split('.').reduce((a, o) => a * 256 + Number(o), 0);
const intIp = (n) => [3, 2, 1, 0].map((b) => Math.floor(n / 256 ** b) % 256).join('.');
const maskInt = (p) => 2 ** 32 - 2 ** (32 - p);
const ORD = ['1st', '2nd', '3rd', '4th'];
function calc(ip, p) {
const n = ipInt(ip), size = 2 ** (32 - p), net = Math.floor(n / size) * size, bc = net + size - 1;
const fixed = Math.floor(p / 8), k = Math.min(3, fixed);
const maskOct = Number(intIp(maskInt(p)).split('.')[k]);
return { net, bc, size, fixed, k, maskOct, block: 256 - maskOct, hostOct: Number(ip.split('.')[k]), netOct: Number(intIp(net).split('.')[k]) };
}

/* Issue #5: the "−2 trap". A block of 2^n addresses has only 2^n − 2 usable hosts. */
function minusTwoNote(need, p) {
const sz = 2 ** (32 - p);
if (need > sz - 2 && need <= sz) return 'So close: a /' + p + ' is ' + sz + ' addresses, but only ' + (sz - 2) + ' are usable (minus network and broadcast). Go one size up.';
return null;
}

/* ---------- Dates, seeds, daily puzzles ---------- */
const EPOCH = Date.UTC(2026, 10, 26);
const dayKey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const todayKey = () => dayKey(new Date());
const dayNum = () => { const d = new Date(); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / 864e5) + 1; };
function rng(seedStr) {
let h = 1779033703 ^ seedStr.length;
for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
let a = h >>> 0;
return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const DIFF = ['Hard', 'Easy', 'Easy', 'Medium', 'Medium', 'Hard', 'Hard'];
function privIp(r) {
const t = ri(r, 0, 2);
return t === 0 ? [10, ri(r, 0, 255), ri(r, 0, 255), ri(r, 0, 255)] : t === 1 ? [172, ri(r, 16, 31), ri(r, 0, 255), ri(r, 0, 255)] : [192, 168, ri(r, 0, 255), ri(r, 0, 255)];
}
/* ---------- State ---------- */
let view = 'home';
let fs = null, fit = null, bd = null, wire = null, quiz = null;
let fx = {};
const MAXT = 4;
const hintsOn = () => store.get().hints !== false;
const MODES = { fs: 'Full Stack', bd: 'Boundaries', fit: 'Fit', wire: 'Wire It', quiz: 'Topology', ports: 'Ports & Protocols' };

/* ---------- Daily progress + streak ---------- */
function markDaily(mode, result) {
const d = store.get(), days = d.days || {}, k = todayKey();
days[k] = Object.assign({}, days[k], { [mode]: result });
store.set('days', days);
}
const dailyDone = (mode) => ((store.get().days || {})[todayKey()] || {})[mode];
function streak() {
const days = store.get().days || {};
let n = 0; const d = new Date();
if (!days[dayKey(d)]) d.setDate(d.getDate() - 1);
while (days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
return n;
}
function countdown() {
const now = new Date(), t = new Date(now); t.setHours(24, 0, 0, 0);
const s = Math.max(0, Math.floor((t - now) / 1000));
return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((x) => String(x).padStart(2, '0')).join(':');
}
setInterval(() => { const el = document.getElementById('cd'); if (el) el.textContent = countdown(); }, 1000);

/* ---------- Play log ----------
   Kept only in this browser (last 1500 events). Settings > "Copy my play log" copies it
   as JSON so you can paste it to a tutor (or Claude) for a review of weak spots. */
const LOGKEY = CONFIG.storageKey + '-log';
const sess = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const memLog = [];
function log(ev) {
const e = Object.assign({ sess, at: new Date().toISOString(), hints: hintsOn() }, ev);
if (!saveOn()) { memLog.push(e); return; }
try {
const arr = JSON.parse(localStorage.getItem(LOGKEY) || '[]');
arr.push(e);
localStorage.setItem(LOGKEY, JSON.stringify(arr.slice(-1500)));
} catch (err) { memLog.push(e); }
}
const readLog = () => { let a = []; try { a = JSON.parse(localStorage.getItem(LOGKEY) || '[]'); } catch (e) {} return a.concat(memLog); };
