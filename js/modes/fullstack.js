/* Mode: Full Stack */
/* meta: { kind: 'daily'|'starter'|'random', idx } */
const metaLabel = (m, z) => m.kind === 'daily' ? 'Daily #' + dayNum() + ' · ' + (z.d || 'Today') : m.kind === 'starter' ? 'Starter #' + (m.idx + 1) + ' · ' + z.d : 'Random practice';
function begin(mode, kind, idx) {
if (!store.get()['seen_' + mode]) { howto = mode; store.set('seen_' + mode, 1); }
if (mode === 'quiz') { startQuiz({ kind: 'random' }); fx = {}; render(); window.scrollTo(0, 0); return; }
if (mode === 'ports') { startPorts({ kind: 'random' }); fx = {}; render(); window.scrollTo(0, 0); return; }
const z = kind === 'daily' ? daily(mode) : kind === 'random' ? randomPuzzle(mode) : (mode === 'fs' ? FS : FIT)[idx];
const meta = { kind, idx };
if (mode === 'fs') {
fs = { meta, z, c: calc(z.ip, z.p), st: stagesFor(z), at: 0, typed: '', tries: 0, res: [], hint: '', hl: 0, guesses: [], note: '', lock: false };
view = 'fs';
log({ type: 'fs-start', kind, puzzle: kind === 'starter' ? idx + 1 : null, host: z.ip + '/' + z.p });
} else if (mode === 'bd') startBD(z, meta);
else if (mode === 'wire') startWire(z, meta);
else {
fit = { meta, z, leaves: [{ s: 0, p: 24, o: -1 }], sel: -1, hist: [], splits: 0, msg: 'Tap a block to split it. Tap a team, then a block, to place it.', tone: '' };
view = 'fit';
log({ type: 'fit-start', kind, puzzle: kind === 'starter' ? idx + 1 : null, base: z.base, teams: z.teams });
}
fx = {}; render(); window.scrollTo(0, 0);
}

/* ---------- Full Stack logic ---------- */
function fsKey(k) {
if (!fs || fs.lock || view !== 'fs') return;
const s = fs.st[fs.at];
if (k === '⌫') fs.typed = fs.typed.slice(0, -1);
else if (k === 'ENTER') return fsSubmit();
else if (k === '.') { if (s.n === 0 || !fs.typed || fs.typed.endsWith('.') || fs.typed.split('.').length >= s.n) return; fs.typed += '.'; }
else {
const parts = fs.typed.split('.'), last = parts[parts.length - 1];
if ((s.n > 0 && last.length >= 3) || fs.typed.length >= (s.n === 0 ? 9 : 15)) return;
fs.typed += k;
}
render();
}
function hostNote(g, a, p) {
const host = 32 - p;
if (g === a + 2) return 'So close. The network and broadcast addresses can\'t be given to hosts.';
if (g === 2 ** (host + 1) - 2 || g === 2 ** (host - 1) - 2) return 'That\'s the count for a neighbouring prefix. Recount the host bits.';
if (g === 2 ** (host + 1) || g === 2 ** (host - 1)) return 'Wrong number of host bits, and don\'t forget the − 2.';
return 'Not quite. Work it out from the host bits rather than guessing.';
}
/* Issue #4: name the classic mix-ups instead of just saying higher/lower. */
function edgeNote(label, g) {
const c = fs.c, nxt = c.bc + 1;
if (label === 'Broadcast') {
if (g === nxt) return 'That\'s the next network. The broadcast is one less.';
if (g === c.bc - 1) return 'That\'s the last usable host. The broadcast is one more.';
if (g === c.net) return 'That\'s the network address, the start of the block. The broadcast is its end.';
const off = g - c.net + 1;
if (off > 0 && off !== c.size && (off === c.size * 2 || off * 2 === c.size || off === c.size * 4 || off * 4 === c.size)) return 'Check your block size: use the same block you used to find the network (' + c.block + ' in the ' + ORD[c.k] + ' octet).';
}
if (label === 'Last host' && g === c.bc) return 'That\'s the broadcast. The last usable host is one before it.';
if (label === 'First host' && g === c.net) return 'That\'s the network address. The first usable host is one after it.';
if (label === 'Network' && g === c.net + 1) return 'That\'s the first usable host. The network address is one before it.';
return null;
}
function fsSubmit() {
const s = fs.st[fs.at], t = fs.typed;
if (!t) { fx.bad = true; fs.note = 'Type an answer first.'; return render(); }
if (s.n === 0) {
if (!/^\d+$/.test(t)) { fx.bad = true; fs.note = 'Numbers only.'; return render(); }
} else {
const parts = t.split('.');
if (parts.length !== s.n || parts.some((x) => x === '' || Number(x) > 255)) {
fx.bad = true; fs.note = 'Enter ' + s.n + ' octet' + (s.n > 1 ? 's' : '') + ' (0–255)' + (s.pre ? ' after ' + s.pre : '') + '. Not counted as a try.';
return render();
}
}
const guess = s.n === 0 ? String(Number(t)) : s.pre + t.split('.').map(Number).join('.');
const right = guess === s.ans;
log({ type: 'fs-guess', stage: s.label, guess, answer: s.ans, correct: right, try: fs.tries + 1, hintLevel: fs.hl });
if (right) { fs.res.push({ t: fs.tries + 1, h: fs.hl > 0 }); fx.solved = fs.at; nextStage(); return; }
fs.tries++;
const isHosts = s.n === 0;
const gv = isHosts ? Number(guess) : ipInt(guess), av = isHosts ? Number(s.ans) : ipInt(s.ans);
const dir = isHosts ? '✗' : gv < av ? '↑' : '↓';
fs.guesses.push({ g: isHosts ? guess : guess.slice(s.pre.length), dir });
if (fs.tries >= MAXT) {
fs.res.push({ t: 0, h: fs.hl > 0 }); fx.solved = fs.at; fx.bad = true;
toast('Answer: ' + s.ans, 2400);
fs.lock = true; render();
setTimeout(() => { fs.lock = false; nextStage(); }, 1600);
return;
}
fx.bad = true;
const left = (MAXT - fs.tries) + ' tr' + (MAXT - fs.tries === 1 ? 'y' : 'ies') + ' left.';
const special = isHosts ? null : edgeNote(s.label, gv);
fs.note = isHosts ? hostNote(gv, av, fs.z.p) + ' ' + left : (special ? special + ' ' : (dir === '↑' ? 'Too low — the answer is higher. ' : 'Too high — the answer is lower. ')) + left;
fs.typed = ''; render();
}
function fsHint() {
if (!fs || fs.lock || !hintsOn() || fs.hl >= 2) return;
const s = fs.st[fs.at];
fs.hl++; fs.hint = fs.hl === 1 ? s.h1 : s.h2;
log({ type: 'fs-hint', stage: s.label, level: fs.hl });
render();
}
function nextStage() {
fs.at++; fs.typed = ''; fs.tries = 0; fs.hint = ''; fs.hl = 0; fs.guesses = []; fs.note = '';
if (fs.at >= fs.st.length) {
const score = fs.res.filter((r) => r.t > 0).length;
if (fs.meta.kind === 'starter') store.set('fs' + fs.meta.idx, score + '/6');
if (fs.meta.kind === 'daily') markDaily('fs', score + '/6');
log({ type: 'fs-done', kind: fs.meta.kind, host: fs.z.ip + '/' + fs.z.p, score, results: fs.res });
view = 'fsdone';
}
render();
}

function vFS() {
const s = fs.st[fs.at], c = fs.c, n = fs.res.length, show = hintsOn();
const prog = '<div class="prog" style="grid-template-columns:repeat(6,minmax(0,1fr))">' + fs.st.map((x, i) => '<i style="' + (i < n ? 'background:' + resColor(fs.res[i]) : i === fs.at ? 'background:var(--ink)' : '') + '"' + (fx.solved === i ? ' class="pop"' : '') + '></i>').join('') + '</div>';
const rows = fs.st.map((x, i) => {
const solved = i < n;
const val = solved ? '<b class="' + (fx.solved === i ? 'pop' : '') + '"><span class="dot" style="background:' + resColor(fs.res[i]) + '"></span>' + (show ? x.ans : '✓') + '</b>' : '<span class="dim">—</span>';
return '<div class="row' + (i === fs.at ? ' on' : '') + (fx.solved === i ? ' flipin' : '') + '"><span class="lbl" style="font-size:13px">' + x.label + '</span>' + val + '</div>';
}).join('');
const pct = (c.block / 256) * 100;
let bar;
if (n < 1) {
bar = '<div class="pad" style="margin-top:12px"><div class="lbl">Address blocks unlock when you solve the mask</div><div class="bar" style="background:var(--seg)"></div><div class="ends"><span>0</span><span>128</span><span>255</span></div></div>';
} else {
const showHit = n >= 2, showRange = n >= 3;
bar = '<div class="pad" style="margin-top:12px"><div style="display:flex;justify-content:space-between" class="lbl"><span>' + ORD[c.k] + ' octet</span><span>' + (c.block === 256 ? 'the whole octet is host bits' : showRange ? 'your block: ' + c.netOct + '–' + (c.netOct + c.block - 1) : showHit ? 'your block' : (256 / c.block) + ' equal blocks') + '</span></div>' +
'<div class="bar" style="background-image:linear-gradient(90deg,var(--seg) calc(100% - 2px),transparent 0);background-size:' + pct + '% 100%">' +
(showHit ? '<div class="hit" style="left:' + (c.netOct / 256) * 100 + '%;width:max(6px,' + pct + '%)"></div>' : '') + '</div>' +
'<div class="ends"><span>0</span><span>128</span><span>255</span></div></div>';
}
const hist = fs.guesses.length ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">' + fs.guesses.map((g) => '<span class="gchip">' + g.g + ' ' + g.dir + '</span>').join('') + '</div>' : '';
const hbtn = show ? '<button class="ib" data-a="hint" aria-label="Show a hint" style="flex:none;border:2px solid var(--ink);height:52px;width:52px;' + (fs.hl >= 2 ? 'opacity:.4' : '') + '"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg></button>' : '';
const hint = fs.hint ? '<div class="hintbox"><b>Hint ' + fs.hl + '/2:</b> ' + fs.hint + '</div>' : '';
return topbar(CONFIG.name, 'FULL STACK', 'fs') + prog +
'<div class="pad" style="text-align:center;margin-top:10px"><div class="lbl">' + metaLabel(fs.meta, fs.z) + '</div><div class="big">' + fs.z.ip + ' <span style="color:var(--acc-t)">/' + fs.z.p + '</span></div></div>' +
'<div class="card">' + rows + '</div>' + bar +
'<div class="pad"><div class="q">' + s.q + '</div><div style="display:flex;gap:8px;align-items:flex-end"><div class="field' + (fx.bad ? ' bad shake' : '') + '" style="flex:1"><span class="pre">' + s.pre + '</span><span>' + fs.typed + '</span><span class="caret"></span></div>' + hbtn + '</div>' +
hist + '<div class="hint" style="min-height:22px">' + fs.note + '</div>' + hint + '</div>' + keypad();
}
function vFSDone() {
const score = fs.res.filter((r) => r.t > 0).length, firsts = fs.res.filter((r) => r.t === 1 && !r.h).length, hinted = fs.res.filter((r) => r.h).length;
const title = score === 6 ? (firsts === 6 ? 'Flawless subnet.' : 'Subnet solved.') : score >= 4 ? 'Nearly there.' : 'Rough packet day.';
const grid = '<div class="grid">' + fs.res.map((r, i) => '<i class="bounce" style="animation-delay:' + i * 90 + 'ms;background:' + resColor(r) + ';position:relative">' + (r.t ? r.t : '✗') + (r.h ? '<sup style="position:absolute;top:1px;right:3px;font-size:9px">H</sup>' : '') + '</i>').join('') + '</div>';
const table = '<table><tbody>' + fs.st.map((x) => '<tr><td>' + x.label + '</td><td class="n"><b>' + x.ans + '</b></td></tr>').join('') + '</tbody></table>';
return topbar('Results') + '<div class="pad done">' +
'<h1>' + title + '</h1><div class="sub">' + fs.z.ip + '/' + fs.z.p + ' · ' + score + '/6 solved · ' + firsts + ' first try, no hint' + (hinted ? ' · ' + hinted + ' with hints' : '') + '</div>' + grid +
'<div class="lbl" style="text-align:center">Number = which try. H = used a hint. ✗ = shown after ' + MAXT + ' misses.</div>' + table + doneFooter('fs', fs.meta, 'fs') + '</div>';
}
