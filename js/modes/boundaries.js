/* Mode: Boundaries */
/* ---------- Boundaries logic ---------- */
const ROLE = { network: 'NET', first: '1st', last: 'LAST', broadcast: 'BC', next: 'NEXT' };
const TASKS = [
{ key: 'network', q: 'Tap the network address', win: 'A' },
{ key: 'first', q: 'Tap the first usable host', win: 'A' },
{ key: 'last', q: 'Tap the last usable host', win: 'B' },
{ key: 'broadcast', q: 'Tap the broadcast address', win: 'B' },
{ key: 'next', q: 'Tap the next network', win: 'B' }
];
function startBD(z, meta) {
const host = ipInt(z.ip), size = 2 ** (32 - z.p);
const net = Math.floor(host / size) * size, bc = net + size - 1;
bd = { meta, z, host, net, bc, size, at: 0, miss: 0, res: [], marked: {}, note: '', tone: '', lock: false };
view = 'bd';
log({ type: 'bd-start', kind: meta.kind, host: z.ip + '/' + z.p });
}
function roleOf(v) {
const { net, bc } = bd;
if (v === net) return 'network';
if (v === net + 1) return 'first';
if (v === bc - 1) return 'last';
if (v === bc) return 'broadcast';
if (v === bc + 1) return 'next';
if (v < net) return v === net - 1 ? 'prevbc' : 'prev';
if (v > bc + 1) return 'nexthost';
return 'host';
}
const ROLE_SAY = {
network: 'That\'s the network address.', first: 'That\'s the first usable host.', last: 'That\'s the last usable host.',
broadcast: 'That\'s the broadcast address.', next: 'That\'s the next network — one past the broadcast.',
prevbc: 'That\'s the previous subnet\'s broadcast.', prev: 'That\'s inside the previous subnet.',
nexthost: 'That\'s inside the next subnet.', host: 'That\'s a host in the middle of this block.'
};
function bdTap(v) {
if (!bd || bd.lock) return;
const task = TASKS[bd.at], role = roleOf(v);
log({ type: 'bd-tap', task: task.key, tapped: v, role, correct: role === task.key, miss: bd.miss });
if (role === task.key) {
bd.marked[v] = role; bd.res.push(bd.miss + 1); fx.mark = v;
bd.note = ROLE_SAY[role].replace('That\'s', 'Yes —'); bd.tone = 'ok';
return bdNext();
}
bd.miss++; fx.shake = v;
bd.note = ROLE_SAY[role] + (bd.miss >= 3 ? '' : ' Try again.'); bd.tone = 'warn';
if (bd.miss >= 3) {
const ans = task.key === 'network' ? bd.net : task.key === 'first' ? bd.net + 1 : task.key === 'last' ? bd.bc - 1 : task.key === 'broadcast' ? bd.bc : bd.bc + 1;
bd.marked[ans] = task.key; bd.res.push(0); fx.mark = ans;
bd.note += ' The answer was ' + intIp(ans) + '.';
bd.lock = true; render();
setTimeout(() => { bd.lock = false; bdNext(); }, 1500);
return;
}
render();
}
function bdNext() {
bd.at++; bd.miss = 0;
if (bd.at >= TASKS.length) {
const score = bd.res.filter((r) => r > 0).length;
if (bd.meta.kind === 'daily') markDaily('bd', score + '/5');
log({ type: 'bd-done', kind: bd.meta.kind, host: bd.z.ip + '/' + bd.z.p, results: bd.res });
setTimeout(() => { view = 'bddone'; render(); }, 700);
} else if (TASKS[bd.at].win !== TASKS[bd.at - 1].win) {
bd.note += ' Now the end of the block.';
}
render();
}

function vBD() {
const task = TASKS[Math.min(bd.at, TASKS.length - 1)], winA = task.win === 'A';
const start = winA ? bd.net - 8 : bd.bc - 15;
const tiles = [];
for (let v = start; v < start + 24; v++) tiles.push(v);
const sh = bdShown(bd.z.p), lab = (v) => intIp(v).split('.').slice(sh).join('.');
const pre = intIp(start).split('.').slice(0, sh).join('.') + '.';
const cols = sh === 3 ? 6 : sh === 2 ? 4 : 3;
const grid = tiles.map((v) => {
const m = bd.marked[v], isHost = v === bd.host;
let cls = 'tile' + (m ? ' got' : '') + (fx.shake === v ? ' shake miss' : '') + (fx.mark === v ? ' pop' : '');
return '<button class="' + cls + '" data-a="bdtap" data-v="' + v + '" aria-label="Address ' + intIp(v) + '"' + (sh < 3 ? ' style="font-size:15px"' : '') + '>' + lab(v) + (m ? '<small>' + ROLE[m] + '</small>' : isHost ? '<small>host</small>' : '') + '</button>';
}).join('');
const prog = '<div class="prog" style="grid-template-columns:repeat(5,minmax(0,1fr))">' + TASKS.map((t, i) => '<i style="' + (i < bd.res.length ? 'background:' + nColor(bd.res[i]) : i === bd.at ? 'background:var(--ink)' : '') + '"></i>').join('') + '</div>';
const color = bd.tone === 'warn' ? 'var(--warn)' : bd.tone === 'ok' ? 'var(--acc-t)' : 'var(--mute)';
return topbar(CONFIG.name, 'BOUNDARIES', 'bd') + prog +
'<div class="pad" style="text-align:center;margin-top:10px"><div class="lbl">' + metaLabel(bd.meta, { d: 'Today' }) + '</div><div class="big">' + bd.z.ip + ' <span style="color:var(--acc-t)">/' + bd.z.p + '</span></div></div>' +
'<div class="pad"><div class="q" style="text-align:center;font-size:20px">' + (bd.at < TASKS.length ? task.q : 'All five found.') + '</div>' +
'<div class="lbl" style="text-align:center;margin-top:4px">' + (winA ? 'Start of the block' : 'End of the block') + ' · tiles show what comes after ' + pre + '</div>' +
'<div class="tiles" style="grid-template-columns:repeat(' + cols + ',minmax(0,1fr))">' + grid + '</div>' +
'<div class="msg" style="margin:10px 0 0;color:' + color + ';text-align:center">' + bd.note + '</div>' +
'<div class="line"><span>network</span><span>first … last</span><span>broadcast</span><span>next network</span></div></div>' +
'<div style="margin-top:auto;padding:16px"><div class="lbl" style="text-align:center">' + (hintsOn() ? 'Find your block from the host and prefix, then tap its edges.' : '') + '</div></div>';
}

function vBDDone() {
const score = bd.res.filter((r) => r > 0).length, firsts = bd.res.filter((r) => r === 1).length;
const title = firsts === 5 ? 'Sharp edges.' : score === 5 ? 'Boundaries found.' : 'Fuzzy edges today.';
const grid = '<div class="grid">' + bd.res.map((r, i) => '<i class="bounce" style="animation-delay:' + i * 90 + 'ms;background:' + nColor(r) + '">' + (r ? r : '✗') + '</i>').join('') + '</div>';
const ans = [['Network', bd.net], ['First host', bd.net + 1], ['Last host', bd.bc - 1], ['Broadcast', bd.bc], ['Next network', bd.bc + 1]];
return topbar('Results') + '<div class="pad done"><h1>' + title + '</h1><div class="sub">' + bd.z.ip + '/' + bd.z.p + ' · ' + firsts + ' of 5 on the first tap</div>' + grid +
'<table><tbody>' + ans.map((a) => '<tr><td>' + a[0] + '</td><td class="n"><b>' + intIp(a[1]) + '</b></td></tr>').join('') + '</tbody></table>' + doneFooter('bd', bd.meta, 'bd') + '</div>';
}
