/* Shared UI: top bar, how-to sheet, keypad, home screen, results footer, render, share */
/* ---------- Views ---------- */
const backBtn = '<button class="ib" data-a="home" aria-label="Back to home"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>';
const topbar = (title, tag, mode) => '<div class="top">' + backBtn + '<span class="logo">' + title + (tag ? '<span class="tag">' + tag + '</span>' : '') + '</span>' + (mode ? '<button class="ib" data-a="howto" data-v="' + mode + '" aria-label="How to play"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17.5v.01"/></svg></button>' : '<span style="width:44px"></span>') + '</div>';
const HOWTO = {
fs: ['One host, six answers.', ['Work out the mask, network, broadcast, usable hosts, first and last host for the address shown.', 'Type on the keypad. Octets that never change are filled in for you.', 'Missed? ↑ means the answer is higher, ↓ lower. Four tries each.', 'Stuck? The bulb button teaches the method, never the answer. Hinted answers get an H.']],
bd: ['Tap the edges of the block.', ['Work out which block the host lives in.', 'Tap the network, first host, last host, broadcast, then the next network.', 'A wrong tap tells you what you hit. Three misses reveals the answer.']],
fit: ['Pack the /24.', ['Tap a block to split it in half.', 'Tap a team, then tap a block big enough for it. Tap a placed team to lift it off.', 'Use the smallest block that fits every team for a Perfect fit. Undo any time.']],
wire: ['Address a real network.', ['Every LAN and every router-to-router link needs its own subnet from the /24.', 'Tap a segment, then type where it starts and its prefix, like 64/26.', 'Router links only need 2 hosts. Finish by setting one PC\'s gateway, then watch the packet travel.']],
quiz: ['Name that topology.', ['Ten quick questions: name the diagram, or answer the fact.', 'Every answer explains why, so even misses teach you something.']],
ports: ['Know your ports.', ['Ten quick questions on the Network+ ports: port to protocol, protocol to port, TCP or UDP, and real firewall problems.', 'Every answer explains why.', 'Ports you miss come back first next round, until you get them right.', 'New to them? Open Learn the ports from the home screen first.']]
};
let howto = null;
const vHow = () => { const h = HOWTO[howto]; return '<div class="sheet-bg" data-a="closehow"><div class="sheet" data-a="noop" role="dialog" aria-modal="true" aria-label="How to play"><div class="lbl">How to play · ' + MODES[howto] + '</div><h2>' + h[0] + '</h2><ul>' + h[1].map((x) => '<li>' + x + '</li>').join('') + '</ul><button class="cta go" data-a="closehow">Let\'s play</button></div></div>'; };
function buzz(ok) { try { if (hapticsOn() && navigator.vibrate) navigator.vibrate(ok ? 12 : [28, 40, 28]); } catch (e) {} }
const keypad = (slash) => '<div class="keys">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((k) => '<button class="k" data-a="key" data-v="' + k + '">' + k + '</button>').join('') +
'<button class="k w2" data-a="key" data-v="ENTER">ENTER</button><button class="k" data-a="key" data-v="' + (slash ? '/' : '.') + '">' + (slash ? '/' : '.') + '</button>' +
'<button class="k w2" data-a="key" data-v="⌫" aria-label="Delete"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 5H9l-6 7 6 7h12z"/><path d="M12 9l6 6M18 9l-6 6"/></svg></button></div>';
const resColor = (r) => !r.t ? 'var(--x)' : r.t === 1 ? 'var(--g)' : r.t === 2 ? 'var(--y)' : 'var(--o)';
const nColor = (t) => resColor({ t });

const ACC = { fs: 'var(--m-fs)', bd: 'var(--m-bd)', fit: 'var(--m-fit)', wire: 'var(--m-wire)', quiz: 'var(--m-quiz)', ports: 'var(--m-quiz)' };
const GLYPH = {
fs: '<path d="M5 7h14M5 12h14M5 17h9"/>',
bd: '<path d="M3 12h18M6 8v8M18 8v8"/>',
fit: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M12 12h8"/>',
wire: '<circle cx="6" cy="7" r="2.5"/><circle cx="18" cy="7" r="2.5"/><path d="M8.5 7h7M6 9.5V18h4"/>',
quiz: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M11 7.2 6.2 15.8M13 7.2l4.8 8.6M7.5 18h9"/>',
ports: '<rect x="3" y="8" width="18" height="10" rx="2"/><path d="M7 12h2M11 12h2M15 12h2M8 8V5h8v3"/>'
};
const glyph = (m) => '<span class="gly" style="background:' + ACC[m] + '"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">' + GLYPH[m] + '</svg></span>';
function vHome() {
const d = store.get(), st = streak();
const SUB = { fs: 'Six answers, one host', bd: 'Tap the block\'s edges', fit: 'Pack every team in', wire: 'Address a network' };
const dayBtn = (m) => { const done = dailyDone(m); return '<button class="day' + (done ? ' done' : '') + '" data-a="play" data-m="' + m + '" data-k="daily">' + glyph(m) + '<b>' + MODES[m] + '</b><span>' + (done ? '✓ ' + done : SUB[m]) + '</span></button>'; };
return '<div class="top"><span style="width:44px"></span><span class="logo">' + CONFIG.name + '</span><button class="ib" data-a="settings" aria-label="Settings"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button></div>' +
'<div class="pad home">' +
'<div class="hello"><div><div class="lbl">' + new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) + ' · #' + dayNum() + '</div><h1>Today\'s puzzles</h1></div>' +
'<div class="streak"><b>' + st + '</b><span>day streak</span></div></div>' +
'<div class="days">' + ['fs', 'bd', 'fit', 'wire'].map(dayBtn).join('') + '</div>' +
'<div class="lbl" style="text-align:center;margin-top:10px">New puzzles in <span id="cd">' + countdown() + '</span></div>' +
'<h3 class="sec">More games</h3>' +
'<button class="listrow" data-a="play" data-m="quiz" data-k="random">' + glyph('quiz') + '<span><b>Name That Topology</b><small>10 quick questions</small></span><span class="chev">›</span></button>' +
'<button class="listrow" data-a="play" data-m="ports" data-k="random">' + glyph('ports') + '<span><b>Ports &amp; Protocols</b><small>10 quick questions' + (portsMissed().length ? ' · ' + portsMissed().length + ' to retry' : '') + '</small></span><span class="chev">›</span></button>' +
'<button class="listrow" data-a="portslearn">' + glyph('ports') + '<span><b>Learn the ports</b><small>Port map, safe pairs, TCP vs UDP</small></span><span class="chev">›</span></button>' +
'<h3 class="sec">Unlimited practice</h3><p class="secsub">A fresh random puzzle every tap.</p>' +
'<div class="lbl" style="margin-top:2px">Prefix range · Full Stack &amp; Boundaries</div>' +
'<div class="seg" role="radiogroup" aria-label="Prefix range for Full Stack and Boundaries practice">' + Object.keys(RANGES).map((k) => '<button role="radio" aria-checked="' + (rangeKey() === k) + '" class="' + (rangeKey() === k ? 'on' : '') + '" data-a="range" data-v="' + k + '">' + RANGES[k][2] + '</button>').join('') + '</div>' +
'<div class="pz" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:8px">' + ['fs', 'bd', 'fit', 'wire'].map((m) => '<button class="pzb" style="border-color:' + ACC[m] + '" data-a="play" data-m="' + m + '" data-k="random">' + MODES[m] + '</button>').join('') + '</div>' +
'<details class="more" open><summary>Starter sets</summary>' +
'<div class="lbl" style="margin:10px 0 6px">Full Stack</div><div class="pz">' +
FS.map((z, i) => { const done = d['fs' + i]; return '<button class="pzb' + (done ? ' done' : '') + '" data-a="play" data-m="fs" data-k="starter" data-v="' + i + '">#' + (i + 1) + ' /' + z.p + '<small>' + (done ? done + ' ✓' : z.d) + '</small></button>'; }).join('') + '</div>' +
'<div class="lbl" style="margin:14px 0 6px">Fit</div><div class="pz">' +
FIT.map((z, i) => { const done = d['fit' + i]; return '<button class="pzb' + (done ? ' done' : '') + '" data-a="play" data-m="fit" data-k="starter" data-v="' + i + '">#' + (i + 1) + ' ' + z.d + '<small>' + (done ? done : z.teams.length + ' teams') + '</small></button>'; }).join('') + '</div></details>' +
'<p class="foot">' + CONFIG.name + ' ' + CONFIG.version + ' · Free, no account. ' + (saveOn() ? 'Progress is saved on this device.' : 'Progress is not being saved (change in Settings).') + '</p></div>';
}

function doneFooter(mode, meta, shareKey) {
const again = meta.kind === 'daily' ? '<div class="lbl" style="text-align:center">Next daily in <b id="cd" style="color:var(--ink)">' + countdown() + '</b> · streak ' + streak() + '</div><button class="ghost" data-a="play" data-m="' + mode + '" data-k="random">Practice a random one</button>'
: meta.kind === 'random' ? '<button class="ghost" data-a="play" data-m="' + mode + '" data-k="random">Another random one</button>'
: ((mode === 'fs' ? FS : FIT)[meta.idx + 1] ? '<button class="ghost" data-a="play" data-m="' + mode + '" data-k="starter" data-v="' + (meta.idx + 1) + '">Next puzzle</button>' : '') + '<button class="ghost" data-a="play" data-m="' + mode + '" data-k="starter" data-v="' + meta.idx + '">Retry this one</button>';
return '<div class="stack2"><button class="cta go" data-a="share" data-v="' + shareKey + '">Share result</button>' + again + '<button class="ghost" data-a="home">Home</button></div><div id="copyhost"></div>';
}

function render() {
const V = { portslearn: vPortsLearn, home: vHome, fs: vFS, fsdone: vFSDone, bd: vBD, bddone: vBDDone, fit: vFit, fitdone: vFitDone, wire: vWire, wiredone: vWireDone, quiz: vQuiz, quizdone: vQuizDone };
app.dataset.view = view;
app.innerHTML = (V[view] || vHome)() + (howto && view !== 'home' ? vHow() : '') + (sheet === 'settings' ? vSettings() : '');
if (fx.bad || fx.shake !== undefined || fx.shakeBtn) buzz(0); else if (fx.solved !== undefined || fx.fill || fx.got || fx.mark !== undefined || fx.pick) buzz(1);
fx = {};
}

/* ---------- Share ---------- */
function shareText(kind) {
const tag = (m) => m.kind === 'daily' ? '#' + dayNum() : m.kind === 'random' ? '(practice)' : '(starter ' + (m.idx + 1) + ')';
if (kind === 'fs') {
const sq = fs.res.map((r) => !r.t ? '⬛' : r.t === 1 ? '🟩' : r.t === 2 ? '🟦' : '⬜').join('');
const h = fs.res.filter((r) => r.h).length;
return CONFIG.name + ' Full Stack ' + tag(fs.meta) + ' ' + fs.res.filter((r) => r.t > 0).length + '/6' + (h ? ' (' + h + ' hint' + (h > 1 ? 's' : '') + ')' : '') + '\n' + sq;
}
if (kind === 'wire') return CONFIG.name + ' Wire It ' + tag(wire.meta) + (wire.result.clean ? ' Clean' : '') + '\n' + wire.result.rows.map((x) => x.ok && x.tries === 1 ? '🟩' : x.ok ? '🟦' : '⬜').join('') + (wire.gwOk === 1 ? '🟩' : wire.gwOk ? '🟦' : '⬛') + ' 📦';
if (kind === 'quiz') return CONFIG.name + (quiz.mode === 'ports' ? ' Ports ' : ' Topology ') + quiz.res.filter(Boolean).length + '/' + quiz.res.length + '\n' + quiz.res.map((x) => x ? '🟩' : '⬛').join('');
if (kind === 'bd') return CONFIG.name + ' Boundaries ' + tag(bd.meta) + '\n' + bd.res.map((r) => !r ? '⬛' : r === 1 ? '🟩' : r === 2 ? '🟦' : '⬜').join('');
const r = fit.result;
return CONFIG.name + ' Fit ' + tag(fit.meta) + (r.perfect ? ' Perfect' : '') + '\n' + r.rows.map((x) => x.ok ? '🟩' : '🟦').join('') + '\n' + fit.splits + ' splits';
}
async function share(kind) {
const t = shareText(kind) + '\n' + CONFIG.siteUrl.replace(/^https?:\/\//, '');
try { await navigator.clipboard.writeText(t); toast('Copied to clipboard'); }
catch (e) {
const host = document.getElementById('copyhost');
if (host) { host.innerHTML = '<div class="lbl">Copy this:</div><textarea class="copybox" readonly></textarea>'; const ta = host.querySelector('textarea'); ta.value = t; ta.focus(); ta.select(); }
}
}

/* ---------- Events ---------- */

/* ---------- Settings sheet ---------- */
let sheet = null, clearArm = false;
const skin = () => { const k = store.get().skin; return SKINS.some((x) => x[0] === k) ? k : null; };
const hapticsOn = () => store.get().haptics !== false;
function applyFont(f) { if (!f || f === 'default') delete document.documentElement.dataset.font; else document.documentElement.dataset.font = f; }
function applySkin(k) {
document.documentElement.dataset.skin = k;
const m = document.querySelector('meta[name="theme-color"]');
if (m) m.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#1b2b34');
}
const sw = (on, act, label) => '<button class="switch' + (on ? ' on' : '') + '" data-a="' + act + '" role="switch" aria-checked="' + on + '" aria-label="' + label + '"><i></i></button>';
function vSettings() {
const cur = document.documentElement.dataset.skin, n = readLog().length, on = hintsOn();
return '<div class="sheet-bg" data-a="closesheet"><div class="sheet" data-a="noop" role="dialog" aria-modal="true" aria-label="Settings"><h2>Settings</h2>' +
'<h3 class="sethead first">Theme</h3><div class="skins">' + SKINS.map((k) => '<button class="skin' + (cur === k[0] ? ' on' : '') + '" data-a="skin" data-v="' + k[0] + '" aria-pressed="' + (cur === k[0]) + '"><span class="sw3" style="background:' + k[2][0] + '"><i style="background:' + k[2][1] + '"></i><i style="background:' + k[2][2] + '"></i></span>' + k[1] + '</button>').join('') + '</div>' +
'<h3 class="sethead">Font</h3><div class="fonts">' + FONTS.map((f) => '<button class="fontopt' + ((document.documentElement.dataset.font || 'default') === f[0] ? ' on' : '') + '" data-a="font" data-v="' + f[0] + '" data-font-preview="' + f[0] + '"><b>' + f[1] + '</b><span class="fp">10.4.200.13 /20</span><small>' + f[2] + '</small></button>').join('') + '</div>' +
'<h3 class="sethead">Gameplay</h3>' +
'<div class="listrow"><span><b>Hints</b><small>' + (on ? 'Practice: the bulb teaches the method, never the answer.' : 'Challenge: no hints, no fit outlines, earlier answers hidden.') + '</small></span>' + sw(on, 'togglehints', 'Hints') + '</div>' +
'<div class="listrow"><span><b>Allow /31 router links</b><small>Advanced. Real routers accept /31 point-to-point links (RFC 3021), but exams expect /30.</small></span>' + sw(store.get().allow31 === true, 'toggle31', 'Allow /31 router links') + '</div>' +
'<div class="listrow"><span><b>Vibration</b><small>Tiny buzz on right and wrong answers (Android)</small></span>' + sw(hapticsOn(), 'togglehaptics', 'Vibration') + '</div>' +
'<h3 class="sethead">Progress and data</h3>' +
'<div class="listrow"><span><b>Save progress on this device</b><small>' + (saveOn() ? 'Streak, results, play log and settings are kept in this browser.' : 'Off: everything was wiped from this device. Nothing is saved, and the next visit starts fresh.') + '</small></span>' + sw(saveOn(), 'togglesave', 'Save progress on this device') + '</div>' +
'<div class="listrow"><span><b>Clear saved progress</b><small>Removes your streak, results and play log from this browser.</small></span><button class="pzb" style="flex:none;min-width:84px' + (clearArm ? ';background:var(--bad);border-color:var(--bad);color:#fff' : '') + '" data-a="clearprog">' + (clearArm ? 'Tap again' : 'Clear') + '</button></div>' +
'<div class="listrow"><span><b>Play log</b><small>' + n + ' moves saved in this browser. Copy it to get a review of your weak spots.</small></span><button class="pzb" style="flex:none;min-width:84px" data-a="copylog">Copy</button></div>' +
'<div id="loghost"></div><button class="cta go" style="margin-top:16px" data-a="closesheet">Done</button></div></div>';
}
async function copyLog() {
const t = JSON.stringify(readLog());
try { await navigator.clipboard.writeText(t); toast('Play log copied'); }
catch (e) { const h = document.getElementById('loghost'); if (h) { h.innerHTML = '<textarea class="copybox" readonly></textarea>'; const ta = h.querySelector('textarea'); ta.value = t; ta.focus(); ta.select(); } }
}
