/* Mode: Wire It */
/* ---------- Wire It ---------- */
function genWire(r, dow) {
const nR = dow === 1 || dow === 2 ? 2 : 3;
const base = privIp(r); base[3] = 0;
const routers = ['R1', 'R2', 'R3'].slice(0, nR);
let segs, total;
do {
segs = []; total = 0;
routers.forEach((R, i) => {
const big = r() < 0.4;
const need = big ? ri(r, 40, 110) : ri(r, 5, 30);
segs.push({ id: 'lan' + i, name: 'LAN ' + String.fromCharCode(65 + i), kind: 'lan', need, a: R });
});
for (let i = 0; i < nR - 1; i++) segs.push({ id: 'wan' + i, name: R_LINK(i), kind: 'link', need: 2, a: routers[i], b: routers[i + 1] });
total = segs.reduce((a, s) => a + size(minPrefix(s.need)), 0);
} while (total > 240);
return { base: base.join('.'), routers, segs, gw: 'lan' + (nR - 1), d: DIFF[dow] };
}
function R_LINK(i) { return ['R1–R2 link', 'R2–R3 link'][i]; }

const allow31 = () => store.get().allow31 === true;
const segUsable = (seg, p) => (p === 31 && seg.kind === 'link' && allow31()) ? 2 : usable(p);
const segBest = (seg) => minPrefix(seg.need);
const segOk = (seg, p) => p === segBest(seg) || (p === 31 && seg.kind === 'link' && allow31());
/* Issue #2: every free, correctly aligned start for a block of prefix p. */
function freeStarts(p, exceptId) {
const out = [], sz = size(p);
for (let st = 0; st < 256; st += sz) {
const hit = wire.z.segs.some((o) => o.id !== exceptId && wire.asg[o.id] && st < wire.asg[o.id].s + size(wire.asg[o.id].p) && wire.asg[o.id].s < st + sz);
if (!hit) out.push(st);
}
return out;
}
/* Plain-language sizing: hosts + 2 reserved addresses, rounded up to a block size. */
const sizeHint = (seg) => { const b = segBest(seg); return seg.name + ' needs ' + seg.need + ' hosts. Add 2 for the network and broadcast addresses: ' + (seg.need + 2) + ' addresses, so the smallest block that fits is a /' + b + ' (' + size(b) + ' addresses).'; };
const listStarts = (arr) => arr.slice(0, 4).map((x) => '.' + x).join(', ') + (arr.length > 4 ? '…' : '');
function startWire(z, meta) {
wire = { meta, z, asg: {}, tries: {}, sel: z.segs[0].id, typed: '', note: '', tone: '', phase: 'assign', gwTries: 0, gwOk: 0, packet: -1 };
view = 'wire';
log({ type: 'wire-start', kind: meta.kind, base: z.base, segs: z.segs.map((s) => s.name + ':' + s.need) });
}
const wpre = () => wire.z.base.split('.').slice(0, 3).join('.') + '.';
function wireKey(k) {
if (!wire || view !== 'wire' || wire.phase === 'packet' || wire.phase === 'done') return;
if (wire.phase === 'assign' && !wire.sel) { wire.note = 'Tap a LAN or link first.'; wire.tone = 'warn'; return render(); }
if (k === '⌫') wire.typed = wire.typed.slice(0, -1);
else if (k === 'ENTER') return wire.phase === 'gw' ? wireGw() : wireSubmit();
else if (k === '/') { if (wire.phase !== 'assign' || !wire.typed || wire.typed.includes('/')) return; wire.typed += '/'; }
else if (k === '.') return;
else { if (wire.typed.length >= 6) return; wire.typed += k; }
render();
}
function wireSubmit() {
const s = wire.z.segs.find((x) => x.id === wire.sel), t = wire.typed;
const m = /^(\d{1,3})\/(\d{1,2})$/.exec(t);
if (!m) { wire.note = 'Type it as start/prefix, like 64/26.'; wire.tone = 'warn'; fx.bad = true; return render(); }
const st = Number(m[1]), p = Number(m[2]);
const fail = (msg, why) => { wire.tries[s.id] = (wire.tries[s.id] || 0) + 1;
/* After two misses on the same segment, if the prefix itself is wrong, say which prefix it needs and where it can start. */
if (hintsOn() && wire.tries[s.id] >= 2 && why !== 'range' && why !== 'prefix31' && p !== segBest(s)) { const b = segBest(s), fr = freeStarts(b, s.id); msg += ' ' + sizeHint(s) + (fr.length ? ' Free /' + b + ' starts: ' + listStarts(fr) + (fr.length > 4 ? '' : '.') : ''); }
wire.note = msg; wire.tone = 'warn'; fx.bad = true; wire.typed = ''; log({ type: 'wire-reject', seg: s.name, need: s.need, guess: t, why }); render(); };
if (st > 255) return fail('Each octet tops out at 255.', 'range');
if (p === 31 && s.kind === 'link' && !allow31()) return fail('A /31 link is valid on real routers (RFC 3021), but exams expect a /30. Turn on /31 links in Settings to use them.', 'prefix31');
if (p === 31 && s.kind !== 'link') return fail('A /31 has room for just two addresses, so it only suits a router-to-router link.', 'prefix');
if (p < 24 || p > 31) return fail('Use a prefix from /24 to /30. You\'re carving up one /24, so nothing bigger than /24 fits.', 'prefix');
if (st % size(p) !== 0) { const lo = st - (st % size(p)), hi = lo + size(p), all = []; for (let x = 0; x < 256; x += size(p)) all.push('.' + x);
return fail(hintsOn() ? '.' + st + ' can\'t start a /' + p + '. A /' + p + ' is ' + size(p) + ' addresses, so it has to start on a multiple of ' + size(p) + (all.length <= 4 ? ': ' + all.join(', ') : ' (nearest: .' + lo + (hi < 256 ? ' or .' + hi : '') + ')') + '.' : '.' + st + ' isn\'t a valid /' + p + ' network address.', 'alignment'); }
if (segUsable(s, p) < s.need) return fail(minusTwoNote(s.need, p) || 'Too small: a /' + p + ' has ' + usable(p) + ' usable hosts, ' + s.name + ' needs ' + s.need + '.' + (hintsOn() ? ' It needs at least a /' + segBest(s) + '.' : ''), 'too small');
const clash = wire.z.segs.find((o) => o.id !== s.id && wire.asg[o.id] && st < wire.asg[o.id].s + size(wire.asg[o.id].p) && wire.asg[o.id].s < st + size(p));
if (clash) { const fr = freeStarts(p, s.id); return fail('Overlaps ' + clash.name + ' (.' + wire.asg[clash.id].s + '/' + wire.asg[clash.id].p + ').' + (hintsOn() ? (fr.length ? ' Free /' + p + ' starts: ' + listStarts(fr) + (fr.length > 4 ? '' : '.') : ' No /' + p + ' is free any more. Check the map.') : ''), 'overlap'); }
wire.asg[s.id] = { s: st, p }; fx.got = s.id; store.set('wireCoached', 1);
const best = segBest(s);
wire.note = s.name + ' → ' + wpre() + st + '/' + p + (hintsOn() && p < best ? '. Works, but a /' + best + ' would waste less.' : '.');
wire.tone = hintsOn() && p < best ? 'warn' : 'ok';
if (p === 31) { wire.note = s.name + ' → ' + wpre() + st + '/31 (RFC 3021 point-to-point link).'; wire.tone = 'ok'; }
log({ type: 'wire-assign', seg: s.name, need: s.need, cidr: '.' + st + '/' + p, best: '/' + best, tries: (wire.tries[s.id] || 0) + 1 });
wire.typed = '';
const next = wire.z.segs.find((x) => !wire.asg[x.id]);
wire.sel = next ? next.id : null;
if (!next) { wire.phase = 'gw'; wire.note = 'All segments addressed. One more thing…'; wire.tone = 'ok'; }
render();
}
function wireGw() {
const s = wire.z.segs.find((x) => x.id === wire.z.gw), a = wire.asg[s.id], ans = a.s + 1;
const t = wire.typed;
if (!/^\d{1,3}$/.test(t)) { wire.note = 'Type the last octet only.'; wire.tone = 'warn'; fx.bad = true; return render(); }
const g = Number(t);
log({ type: 'wire-gw', guess: g, answer: ans, correct: g === ans });
if (g === ans) { wire.gwOk = wire.gwTries + 1; wire.note = 'Gateway set. Sending a packet…'; wire.tone = 'ok'; wire.typed = ''; wire.phase = 'packet'; render(); return runPacket(); }
wire.gwTries++; wire.typed = ''; fx.bad = true;
const r = g === a.s ? 'That\'s the network address — it can\'t be assigned to the router.' : g === a.s + size(a.p) - 1 ? 'That\'s the broadcast address.' : g < a.s || g >= a.s + size(a.p) ? 'That\'s outside ' + s.name + '\'s subnet, so the PC couldn\'t reach it.' : 'That\'s in the subnet, but the router uses the first usable address here.';
if (wire.gwTries >= 3) { wire.gwOk = 0; wire.note = r + ' It was .' + ans + '. Sending a packet…'; wire.tone = 'warn'; wire.phase = 'packet'; render(); return runPacket(); }
wire.note = r; wire.tone = 'warn'; render();
}
function runPacket() {
const steps = wirePath().length;
let i = 0;
const tick = () => {
wire.packet = i; render();
if (i++ < steps - 1) setTimeout(tick, 520);
else setTimeout(() => { wire.phase = 'done'; finishWire(); }, 700);
};
setTimeout(tick, 300);
}
function finishWire() {
const rows = wire.z.segs.map((s) => { const a = wire.asg[s.id], best = segBest(s); return { name: s.name, need: s.need, s: a.s, p: a.p, best, ok: segOk(s, a.p), tries: (wire.tries[s.id] || 0) + 1 }; });
const clean = rows.every((r) => r.ok && r.tries === 1) && wire.gwOk === 1;
wire.result = { rows, clean };
if (wire.meta.kind === 'daily') markDaily('wire', clean ? 'Clean' : 'Wired');
log({ type: 'wire-done', kind: wire.meta.kind, rows, gateway: wire.gwOk });
view = 'wiredone'; render();
}
/* Diagram geometry: routers in a row, a switch + PC under each. */
function wireGeo() {
const n = wire.z.routers.length, W = 340;
const xs = n === 2 ? [95, 245] : [60, 170, 280];
return { W, H: 262, xs, ry: 52, sy: 132, py: 192 };
}
function wirePath() {
const g = wireGeo(), n = wire.z.routers.length, pts = [[g.xs[0], g.py], [g.xs[0], g.sy], [g.xs[0], g.ry]];
for (let i = 1; i < n; i++) pts.push([g.xs[i], g.ry]);
pts.push([g.xs[n - 1], g.sy], [g.xs[n - 1], g.py]);
return pts;
}
function vWireSvg() {
const g = wireGeo(), z = wire.z;
const segColor = (id) => wire.asg[id] ? 'var(--g)' : wire.sel === id ? 'var(--ink)' : 'var(--line)';
const label = (id) => wire.asg[id] ? '.' + wire.asg[id].s + '/' + wire.asg[id].p : '?';
let out = '<svg class="wsvg" viewBox="0 0 ' + g.W + ' ' + g.H + '" width="100%" style="max-width:' + g.W + 'px;display:block;margin:0 auto" role="img" aria-label="Network diagram: ' + z.routers.join(', ') + ' in a chain, each with a LAN">';
z.segs.filter((s) => s.kind === 'link').forEach((s, i) => {
const x1 = g.xs[i], x2 = g.xs[i + 1], mx = (x1 + x2) / 2, c = segColor(s.id);
out += '<g data-a="wsel" data-v="' + s.id + '" style="cursor:pointer"><line x1="' + x1 + '" y1="' + g.ry + '" x2="' + x2 + '" y2="' + g.ry + '" stroke="' + c + '" stroke-width="' + (wire.sel === s.id ? 5 : 4) + '"' + (wire.asg[s.id] ? '' : ' stroke-dasharray="6 5"') + '/>' +
'<rect x="' + (mx - 34) + '" y="' + (g.ry - 34) + '" width="68" height="22" rx="11" fill="var(--bg)" stroke="' + c + '" stroke-width="2"/><text x="' + mx + '" y="' + (g.ry - 19) + '" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ink)">' + label(s.id) + '</text></g>';
});
z.segs.filter((s) => s.kind === 'lan').forEach((s, i) => {
const x = g.xs[i], c = segColor(s.id);
out += '<g data-a="wsel" data-v="' + s.id + '" style="cursor:pointer"><line x1="' + x + '" y1="' + g.ry + '" x2="' + x + '" y2="' + g.py + '" stroke="' + c + '" stroke-width="' + (wire.sel === s.id ? 5 : 4) + '"' + (wire.asg[s.id] ? '' : ' stroke-dasharray="6 5"') + '/>' +
'<rect x="' + (x - 22) + '" y="' + (g.sy - 12) + '" width="44" height="24" rx="5" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><text x="' + x + '" y="' + (g.sy + 4) + '" text-anchor="middle" font-size="10" font-weight="800" fill="var(--ink)">SW</text>' +
'<rect x="' + (x - 16) + '" y="' + (g.py - 12) + '" width="32" height="22" rx="3" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><line x1="' + (x - 8) + '" y1="' + (g.py + 14) + '" x2="' + (x + 8) + '" y2="' + (g.py + 14) + '" stroke="var(--ink)" stroke-width="2"/>' +
'<text x="' + x + '" y="' + (g.py + 30) + '" text-anchor="middle" font-size="10" font-weight="700" fill="var(--mute)">' + s.name + ' · ' + s.need + '</text>' +
'<text x="' + x + '" y="' + (g.py + 47) + '" text-anchor="middle" font-size="12" font-weight="800" fill="' + (wire.asg[s.id] ? 'var(--acc-t)' : wire.sel === s.id ? 'var(--ink)' : 'var(--mute)') + '">' + label(s.id) + '</text></g>';
});
z.routers.forEach((R, i) => {
out += '<circle cx="' + g.xs[i] + '" cy="' + g.ry + '" r="18" fill="var(--ink)"/><text x="' + g.xs[i] + '" y="' + (g.ry + 4) + '" text-anchor="middle" font-size="11" font-weight="800" fill="var(--bg)">' + R + '</text>';
});
if (wire.packet >= 0) {
const pts = wirePath(), [px, py] = pts[Math.min(wire.packet, pts.length - 1)];
out += '<circle cx="' + px + '" cy="' + py + '" r="8" fill="#6dbf76" stroke="var(--bg)" stroke-width="3" class="pop"/>';
}
return out + '</svg>';
}
/* Issue #1: a map of the /24 showing which ranges are taken, plus a live preview of what you're typing. */
function vWireMap() {
const z = wire.z, sel = z.segs.find((x) => x.id === wire.sel);
let blocks = z.segs.filter((x) => wire.asg[x.id]).map((x) => {
const a = wire.asg[x.id], left = a.s / 256 * 100, wd = size(a.p) / 256 * 100;
const short = x.kind === 'link' ? x.name.replace(' link', '') : x.name.replace('LAN ', '');
return '<div class="mapb' + (wire.sel === x.id ? ' cur' : '') + '" style="left:' + left + '%;width:' + wd + '%" title="' + x.name + ' .' + a.s + '/' + a.p + '">' + (wd >= 9 ? '<span>' + short + '</span>' : '') + '</div>';
}).join('');
const m = /^(\d{1,3})\/(\d{1,2})$/.exec(wire.typed || '');
if (hintsOn() && m && sel && wire.phase === 'assign') {
const st = Number(m[1]), p = Number(m[2]);
if (st < 256 && p >= 24 && p <= 31) {
const ok = st % size(p) === 0 && !z.segs.some((o) => o.id !== sel.id && wire.asg[o.id] && st < wire.asg[o.id].s + size(wire.asg[o.id].p) && wire.asg[o.id].s < st + size(p));
blocks += '<div class="mapghost' + (ok ? '' : ' bad') + '" style="left:' + (st / 256 * 100) + '%;width:' + Math.max(size(p) / 256 * 100, 0.8) + '%"></div>';
}
}
const used = z.segs.filter((x) => wire.asg[x.id]).reduce((acc, x) => acc + size(wire.asg[x.id].p), 0);
return '<div class="pad" style="margin-top:6px"><div class="lbl" style="display:flex;justify-content:space-between"><span>Address map · ' + wpre() + '0/24</span><span>' + (256 - used) + ' of 256 free</span></div>' +
'<div class="map">' + blocks + '</div><div class="ends"><span>.0</span><span>.64</span><span>.128</span><span>.192</span><span>.255</span></div></div>';
}
/* Issue #7: a one-time coach line the first time someone plays Wire It (practice mode only). */
function vWireCoach(sel) {
if (!hintsOn() || store.get().wireCoached || !sel || wire.phase !== 'assign') return '';
const b = segBest(sel), fr = freeStarts(b, sel.id);
return '<div class="hintbox" style="margin-top:8px"><b>How to answer:</b> ' + sel.name + ' needs ' + sel.need + ' hosts. The smallest block that fits is a /' + b + ' (' + usable(b) + ' usable). /' + b + ' blocks start at multiples of ' + size(b) + ', so type something like <b>' + (fr[0] !== undefined ? fr[0] : 0) + '/' + b + '</b>. Watch the address map fill in as you go.</div>';
}
function vWire() {
const z = wire.z, sel = z.segs.find((s) => s.id === wire.sel);
const list = '<div class="seglist">' + z.segs.map((s) => {
const a = wire.asg[s.id];
return '<button class="segrow' + (wire.sel === s.id ? ' on' : '') + (a ? ' ok' : '') + (fx.got === s.id ? ' pop' : '') + '" data-a="wsel" data-v="' + s.id + '"><span><b>' + s.name + '</b> <span class="lbl">' + (s.kind === 'link' ? '2 hosts' : s.need + ' hosts') + '</span></span><b>' + (a ? wpre() + a.s + '/' + a.p : '—') + '</b></button>';
}).join('') + '</div>';
const color = wire.tone === 'warn' ? 'var(--warn)' : wire.tone === 'ok' ? 'var(--acc-t)' : 'var(--mute)';
let q = '', pre = wpre();
if (wire.phase === 'assign') q = sel ? 'Subnet for ' + sel.name + ' (' + (sel.kind === 'link' ? '2 hosts' : sel.need + ' hosts') + ')' : 'Tap a segment';
else if (wire.phase === 'gw') { const g = z.segs.find((s) => s.id === z.gw); q = 'PC on ' + g.name + ': default gateway? Routers use the first usable address.'; }
else q = 'Packet on its way…';
const input = wire.phase === 'assign' || wire.phase === 'gw' ? '<div class="field' + (fx.bad ? ' bad shake' : '') + '"><span class="pre">' + pre + '</span><span>' + wire.typed + '</span><span class="caret"></span></div>' : '';
return topbar(CONFIG.name, 'WIRE IT', 'wire') +
'<div class="pad whead" style="margin-top:10px;display:flex;justify-content:space-between;align-items:flex-end"><div><div class="lbl">' + metaLabel(wire.meta, z) + '</div><div class="big">' + z.base + ' <span style="color:var(--acc-t)">/24</span></div></div><div class="lbl" style="text-align:right;max-width:44%">Give every LAN and link its own subnet</div></div>' +
'<div class="split"><div class="col-a"><div class="pad" style="margin-top:6px">' + vWireSvg() + '</div>' + vWireMap() + '</div><div class="col-b">' + list +
/* The question, input, feedback and keypad stay pinned to the bottom on phones so they never scroll out of view. */
'<div class="wdock"><div class="pad">' + vWireCoach(sel) + '<div class="q" style="font-size:15px">' + q + '</div>' + input + '<div class="hint" style="min-height:20px;color:' + color + '">' + wire.note + '</div></div>' +
(wire.phase === 'assign' || wire.phase === 'gw' ? keypad(true) : '') + '</div></div></div>';
}
function vWireDone() {
const { rows, clean } = wire.result;
const grid = '<div class="grid">' + rows.map((r, i) => '<i class="bounce" style="animation-delay:' + i * 90 + 'ms;background:' + (r.ok && r.tries === 1 ? 'var(--g)' : r.ok ? 'var(--y)' : 'var(--o)') + '">' + (r.ok ? r.tries : '↓') + '</i>').join('') +
'<i class="bounce" style="animation-delay:' + rows.length * 90 + 'ms;background:' + (wire.gwOk === 1 ? 'var(--g)' : wire.gwOk ? 'var(--y)' : 'var(--x)') + '">GW</i></div>';
const table = '<table><thead><tr><th>Segment</th><th class="n">Need</th><th class="n">Subnet</th></tr></thead><tbody>' + rows.map((r) => '<tr><td>' + (r.ok ? '✓ ' : '↓ ') + r.name + '</td><td class="n">' + r.need + '</td><td class="n">.' + r.s + '/' + r.p + (r.ok ? '' : ' <span style="color:var(--warn)">(/' + r.best + ')</span>') + '</td></tr>').join('') + '</tbody></table>';
return topbar('Results') + '<div class="pad done"><h1>' + (clean ? 'Clean network.' : 'Packets flowing.') + '</h1><div class="sub">' + wire.z.base + '/24 · ' + rows.length + ' segments addressed</div>' + grid +
'<div class="lbl" style="text-align:center">Number = tries · ↓ = a smaller prefix would do · GW = gateway</div>' + table + doneFooter('wire', wire.meta, 'wire') + '</div>';
}

