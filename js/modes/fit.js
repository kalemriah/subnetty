/* Mode: Fit */
/* ---------- Fit logic ---------- */
const size = (p) => 2 ** (32 - p);
const usable = (p) => size(p) - 2;
const minPrefix = (need) => { let p = 30; while (p > 24 && usable(p) < need) p--; return p; };
function snap() { return JSON.stringify({ l: fit.leaves, s: fit.splits }); }
function rectOf(s, p, W) {
let x = 0, y = 0, w = W, h = W;
for (let d = 1; d <= p - 24; d++) {
const bit = Math.floor(s / 2 ** (8 - d)) % 2;
if (d % 2) { w /= 2; if (bit) x += w; } else { h /= 2; if (bit) y += h; }
}
return { x, y, w, h };
}
const overlapsRes = (s, p) => fit.z.res.some((r) => s < r.s + size(r.p) && r.s < s + size(p));
const isRes = (s, p) => fit.z.res.some((r) => r.s === s && r.p === p);
function fitLeaf(idx) {
const l = fit.leaves[idx];
if (isRes(l.s, l.p)) { fit.msg = 'That range is reserved.'; fit.tone = 'warn'; fx.shake = idx; return render(); }
if (l.o >= 0) {
fit.hist.push(snap()); const name = fit.z.teams[l.o][0]; l.o = -1;
fit.msg = name + ' removed.'; fit.tone = ''; return render();
}
if (fit.sel >= 0) {
const [name, need] = fit.z.teams[fit.sel];
if (usable(l.p) < need) { log({ type: 'fit-reject', team: name, need, block: '.' + l.s + '/' + l.p, why: 'too small' }); fit.msg = minusTwoNote(need, l.p) || 'Too small: a /' + l.p + ' holds ' + usable(l.p) + ' hosts, ' + name + ' needs ' + need + '.'; fit.tone = 'warn'; fx.shake = idx; return render(); }
if (overlapsRes(l.s, l.p)) { log({ type: 'fit-reject', team: name, block: '.' + l.s + '/' + l.p, why: 'reserved overlap' }); fit.msg = 'That block overlaps the reserved range. Split it further.'; fit.tone = 'warn'; fx.shake = idx; return render(); }
fit.hist.push(snap()); l.o = fit.sel; fx.fill = l.s + '/' + l.p;
const best = minPrefix(need);
if (hintsOn()) { fit.msg = best > l.p ? name + ' placed. It fits, but a smaller block would waste less.' : name + ' placed on .' + l.s + '/' + l.p + '. Snug.'; fit.tone = best > l.p ? 'warn' : 'ok'; }
else { fit.msg = name + ' placed on .' + l.s + '/' + l.p + '.'; fit.tone = ''; }
log({ type: 'fit-place', team: name, need, block: '.' + l.s + '/' + l.p, best: '/' + best });
fit.sel = -1; return render();
}
if (l.p >= 30) { fit.msg = 'A /30 is the smallest block here (2 hosts).'; fit.tone = 'warn'; fx.shake = idx; return render(); }
fit.hist.push(snap());
const half = size(l.p + 1);
fit.leaves.splice(idx, 1, { s: l.s, p: l.p + 1, o: -1 }, { s: l.s + half, p: l.p + 1, o: -1 });
fit.splits++; log({ type: 'fit-split', block: '.' + l.s + '/' + l.p }); fx.born = l.p + 1; fx.bornS = [l.s, l.s + half];
fit.msg = '/' + l.p + ' → two /' + (l.p + 1) + 's (' + usable(l.p + 1) + ' hosts each).'; fit.tone = '';
render();
}
function fitUndo() {
if (!fit.hist.length) { fit.msg = 'Nothing to undo.'; fit.tone = ''; return render(); }
log({ type: 'fit-undo' });
const h = JSON.parse(fit.hist.pop()); fit.leaves = h.l; fit.splits = h.s; fit.sel = -1; fit.msg = 'Undone.'; fit.tone = ''; render();
}
function fitCheck() {
const placed = fit.leaves.filter((l) => l.o >= 0).length;
if (placed < fit.z.teams.length) { fit.msg = 'Place every team first (' + placed + ' of ' + fit.z.teams.length + ').'; fit.tone = 'warn'; fx.shakeBtn = true; return render(); }
const rows = fit.z.teams.map((t, i) => {
const l = fit.leaves.find((x) => x.o === i), best = minPrefix(t[1]);
return { name: t[0], need: t[1], p: l.p, s: l.s, waste: usable(l.p) - t[1], best, ok: l.p === best };
});
const perfect = rows.every((r) => r.ok), waste = rows.reduce((a, r) => a + r.waste, 0);
fit.result = { perfect, waste, rows };
if (fit.meta.kind === 'starter') store.set('fit' + fit.meta.idx, perfect ? 'Perfect' : 'Solved');
if (fit.meta.kind === 'daily') markDaily('fit', perfect ? 'Perfect' : 'Solved');
log({ type: 'fit-done', kind: fit.meta.kind, perfect, waste, splits: fit.splits, rows });
view = 'fitdone'; render();
}

function vFit() {
const W = window.innerWidth >= 960 ? 440 : Math.min(window.innerWidth - 36, 340), show = hintsOn();
const leaves = fit.leaves.map((l, i) => {
const r = rectOf(l.s, l.p, W), sm = r.w < 58 || r.h < 58;
const res = isRes(l.s, l.p), own = l.o >= 0, key = l.s + '/' + l.p;
let cls = 'leaf' + (sm ? ' sm' : '') + (own ? ' own' : '');
if (fx.born === l.p && fx.bornS && fx.bornS.includes(l.s)) cls += ' splitin';
if (fx.fill === key) cls += ' fill';
if (fx.shake === i) cls += ' shake';
if (show && fit.sel >= 0 && !own && !res && usable(l.p) >= fit.z.teams[fit.sel][1] && !overlapsRes(l.s, l.p)) cls += ' fitok';
const bg = own ? 'background:' + TEAMC[l.o % TEAMC.length] + ';' : '';
const name = own ? fit.z.teams[l.o][0] : '';
const inner = sm ? (own ? '<span class="nm">' + name.slice(0, 4) + '</span>' : '/' + l.p) :
(own ? '<span class="nm">' + name + '</span><span>.' + l.s + '/' + l.p + ' · ' + usable(l.p) + ' hosts</span>' : '<span>.' + l.s + '/' + l.p + '</span><span>' + usable(l.p) + ' hosts</span>');
return '<button class="' + cls + '" data-a="leaf" data-v="' + i + '" aria-label="Block .' + l.s + '/' + l.p + (own ? ', ' + name : ', empty') + '" style="left:' + (r.x + 2) + 'px;top:' + (r.y + 2) + 'px;width:' + (r.w - 4) + 'px;height:' + (r.h - 4) + 'px;' + bg + '">' + inner + '</button>';
}).join('');
const resv = fit.z.res.map((rv) => { const r = rectOf(rv.s, rv.p, W); return '<div class="res" style="left:' + (r.x + 2) + 'px;top:' + (r.y + 2) + 'px;width:' + (r.w - 4) + 'px;height:' + (r.h - 4) + 'px">' + rv.label + ' .' + rv.s + '/' + rv.p + '</div>'; }).join('');
const placedSet = new Set(fit.leaves.filter((l) => l.o >= 0).map((l) => l.o));
const chips = fit.z.teams.map((t, i) => '<button class="chip' + (fit.sel === i ? ' sel' : placedSet.has(i) ? ' done' : '') + '" data-a="chip" data-v="' + i + '"><b>' + (placedSet.has(i) ? '✓ ' : '') + t[0] + '</b><span>needs ' + t[1] + ' hosts</span></button>').join('');
const color = fit.tone === 'warn' ? 'var(--warn)' : fit.tone === 'ok' ? 'var(--acc-t)' : 'var(--mute)';
const ready = placedSet.size === fit.z.teams.length;
return topbar('Fit', '', 'fit') +
'<div class="pad" style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:12px"><div><div class="lbl">' + metaLabel(fit.meta, fit.z) + '</div><div class="big">' + fit.z.base + ' <span style="color:var(--acc-t)">/24</span></div></div><div class="lbl" style="text-align:right">Splits<div class="big">' + fit.splits + '</div></div></div>' +
'<div class="msg" style="color:' + color + '">' + fit.msg + '</div>' +
'<div class="split"><div class="col-a"><div class="board" style="width:' + W + 'px;height:' + W + 'px">' + leaves + resv + '</div></div><div class="col-b">' +
'<div class="chips">' + chips + '</div>' +
'<div class="btns"><button class="ghost" data-a="undo">Undo</button><button class="ghost" data-a="reset">Reset</button><button class="cta' + (ready ? ' go' : '') + (fx.shakeBtn ? ' shake' : '') + '" data-a="check">Check</button></div></div></div>';
}

function vFitDone() {
const { perfect, waste, rows } = fit.result;
const free = fit.leaves.filter((l) => l.o < 0 && !isRes(l.s, l.p)).reduce((a, l) => a + size(l.p), 0);
const table = '<table><thead><tr><th>Team</th><th class="n">Need</th><th class="n">Block</th><th class="n">Spare</th></tr></thead><tbody>' +
rows.map((r) => '<tr><td>' + (r.ok ? '✓ ' : '↓ ') + r.name + '</td><td class="n">' + r.need + '</td><td class="n">.' + r.s + '/' + r.p + '</td><td class="n">' + r.waste + (r.ok ? '' : ' <span style="color:var(--warn)">(/' + r.best + ')</span>') + '</td></tr>').join('') + '</tbody></table>';
const grid = '<div class="grid">' + rows.map((r, i) => '<i class="bounce" style="animation-delay:' + i * 90 + 'ms;background:' + (r.ok ? 'var(--g)' : 'var(--y)') + '">' + (r.ok ? '✓' : '↓') + '</i>').join('') + '</div>';
return topbar('Results') + '<div class="pad done">' +
'<h1>' + (perfect ? 'Perfect fit.' : 'Everyone fits.') + '</h1><div class="sub">' + fit.splits + ' splits · ' + waste + ' spare host addresses · ' + free + ' addresses left unused</div>' + grid +
'<div class="lbl" style="text-align:center">✓ smallest possible block · ↓ could go one size smaller or more</div>' + table + doneFooter('fit', fit.meta, 'fit') + '</div>';
}

