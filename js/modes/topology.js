/* Mode: Name That Topology */
/* ---------- Name That Topology ---------- */
const TOPO = {
star: { name: 'Star', why: 'Every device connects to one central switch. Easy to manage, but the centre is a single point of failure.' },
fullmesh: { name: 'Full mesh', why: 'Every node links to every other node: n(n−1)/2 links. Maximum redundancy, maximum cost.' },
partial: { name: 'Partial mesh', why: 'Some nodes have several links, but not to everyone. A middle ground between cost and redundancy.' },
ring: { name: 'Ring', why: 'Each node connects to two neighbours in a loop. Seen in legacy Token Ring and fibre/SONET rings, often doubled for redundancy.' },
bus: { name: 'Bus', why: 'Everything shares one backbone cable with a terminator at each end. Legacy coax Ethernet; one break takes the segment down.' },
hub: { name: 'Hub-and-spoke', why: 'Branch sites connect to a central hub site and reach each other through it. Common WAN design.' },
spine: { name: 'Spine-leaf', why: 'Every leaf switch connects to every spine switch; leaves never link to leaves. Data centres use it for predictable east-west latency.' },
p2p: { name: 'Point-to-point', why: 'A single direct link between exactly two endpoints, like a router-to-router WAN link.' },
tier: { name: 'Three-tier', why: 'Core, distribution and access layers. End devices plug into the access layer.' }
};
function topoSvg(type) {
const nodes = [], edges = [], extra = [];
const ring = (n, cx, cy, rad, rot) => Array.from({ length: n }, (_, i) => [cx + rad * Math.cos((i / n) * 2 * Math.PI - Math.PI / 2 + (rot || 0)), cy + rad * Math.sin((i / n) * 2 * Math.PI - Math.PI / 2 + (rot || 0))]);
if (type === 'star') {
extra.push('<rect x="52" y="8" width="196" height="184" rx="14" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="3 4" opacity=".5"/><text x="62" y="24" font-size="10" font-weight="800" fill="var(--ink)" opacity=".6">LAN</text>');
nodes.push([150, 100, 'sw', 'Switch']); ring(6, 150, 100, 64).forEach((p) => { nodes.push([p[0], p[1], 'pc']); edges.push([0, nodes.length - 1]); });
}
if (type === 'fullmesh') { ring(6, 150, 100, 80, Math.PI / 6).forEach((p) => nodes.push(p)); for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) edges.push([i, j]); }
if (type === 'partial') { ring(6, 150, 100, 76).forEach((p) => nodes.push(p)); [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 3], [1, 4]].forEach((e) => edges.push(e)); }
if (type === 'ring') { ring(6, 150, 100, 76).forEach((p) => nodes.push(p)); for (let i = 0; i < 6; i++) edges.push([i, (i + 1) % 6]); }
if (type === 'bus') {
extra.push('<line x1="24" y1="100" x2="276" y2="100" stroke="var(--ink)" stroke-width="4" class="draw"/><rect x="16" y="90" width="8" height="20" fill="var(--ink)"/><rect x="276" y="90" width="8" height="20" fill="var(--ink)"/>');
[[60, 45], [120, 155], [180, 45], [240, 155], [90, 155], [210, 45]].forEach((p) => { nodes.push(p); nodes.push([p[0], 100, 'tap']); edges.push([nodes.length - 2, nodes.length - 1]); });
}
if (type === 'hub') {
extra.push('<text x="150" y="58" text-anchor="middle" font-size="10" font-weight="800" fill="var(--ink)" opacity=".6">WAN</text>');
nodes.push([150, 100, 'site', 'HQ']); [[48, 30], [252, 30], [48, 170], [252, 170]].forEach((p) => { nodes.push([p[0], p[1], 'site', 'Branch']); edges.push([0, nodes.length - 1, 'wan']); });
}
if (type === 'spine') { [[100, 40], [200, 40]].forEach((p) => nodes.push([p[0], p[1], 'sw'])); [45, 115, 185, 255].forEach((x) => nodes.push([x, 160, 'sw'])); for (let s = 0; s < 2; s++) for (let l = 2; l < 6; l++) edges.push([s, l]); }
if (type === 'p2p') { nodes.push([70, 100, 'rt'], [230, 100, 'rt']); edges.push([0, 1]); }
if (type === 'tier') {
[[115, 30], [185, 30]].forEach((p) => nodes.push([p[0], p[1], 'sw'])); [[95, 100], [205, 100]].forEach((p) => nodes.push([p[0], p[1], 'sw'])); [40, 110, 190, 260].forEach((x) => nodes.push([x, 170, 'sw']));
edges.push([0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 4], [2, 5], [3, 6], [3, 7]);
}
let s = '<svg viewBox="0 0 300 200" class="topo" role="img" aria-label="Network topology diagram">' + extra.join('');
edges.forEach((e, i) => { const a = nodes[e[0]], b = nodes[e[1]]; s += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="var(--ink)" stroke-width="2.5"' + (e[2] === 'wan' ? ' stroke-dasharray="5 4"' : '') + ' class="draw" style="animation-delay:' + (200 + i * 50) + 'ms"/>'; });
nodes.forEach((n, i) => {
const st = 'style="animation-delay:' + i * 40 + 'ms"';
const [x, y, k, lab] = n;
if (k === 'tap') s += '<circle cx="' + x + '" cy="' + y + '" r="3.5" fill="var(--ink)"/>';
else if (k === 'sw') { const w = lab ? 52 : 34; s += '<g class="nodepop" ' + st + '><rect x="' + (x - w / 2) + '" y="' + (y - 11) + '" width="' + w + '" height="22" rx="5" fill="var(--g2)"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="' + (lab ? 10 : 9) + '" font-weight="800" fill="var(--ink)">' + (lab || 'SW') + '</text></g>'; }
else if (k === 'pc') s += '<g class="nodepop" ' + st + '><rect x="' + (x - 12).toFixed(1) + '" y="' + (y - 10).toFixed(1) + '" width="24" height="16" rx="2" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/><line x1="' + (x - 6).toFixed(1) + '" y1="' + (y + 10).toFixed(1) + '" x2="' + (x + 6).toFixed(1) + '" y2="' + (y + 10).toFixed(1) + '" stroke="var(--ink)" stroke-width="2.5"/></g>';
else if (k === 'rt') s += '<circle cx="' + x + '" cy="' + y + '" r="18" fill="var(--g2)" class="nodepop" ' + st + '/>';
else if (k === 'site') s += '<rect x="' + (x - (lab.length > 4 ? 26 : 20)) + '" y="' + (y - 13) + '" width="' + (lab.length > 4 ? 52 : 40) + '" height="26" rx="4" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5" class="nodepop" ' + st + '/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="10" font-weight="800" fill="var(--ink)">' + lab + '</text>';
else s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="11" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5" class="nodepop" ' + st + '/>';
});
return s + '</svg>';
}
const FACTS = [
{ q: 'How many links does a full mesh of 5 nodes need?', a: '10', opts: ['5', '10', '20', '25'], why: 'n(n−1)/2 = 5 × 4 / 2 = 10.' },
{ q: 'How many links does a full mesh of 6 nodes need?', a: '15', opts: ['6', '12', '15', '30'], why: 'n(n−1)/2 = 6 × 5 / 2 = 15.' },
{ q: 'In a spine-leaf design, what does each leaf switch connect to?', a: 'Every spine switch', opts: ['Every spine switch', 'Every other leaf', 'One spine only', 'The core router only'], why: 'Leaves connect to every spine and never to each other, so any two servers are the same number of hops apart.' },
{ q: 'Traffic between servers inside the same data center is called…', a: 'East-west', opts: ['East-west', 'North-south', 'Upstream', 'Backhaul'], why: 'East-west stays inside the data center; north-south enters or leaves it.' },
{ q: 'Traffic entering or leaving the data center is called…', a: 'North-south', opts: ['North-south', 'East-west', 'Lateral', 'Broadcast'], why: 'North-south flows between the data center and the outside world.' },
{ q: 'Which design merges the core and distribution layers into one?', a: 'Collapsed core', opts: ['Collapsed core', 'Three-tier', 'Spine-leaf', 'Partial mesh'], why: 'Smaller campuses often collapse core and distribution to save on hardware.' },
{ q: 'Which topology needs a terminator at each end of the cable?', a: 'Bus', opts: ['Bus', 'Ring', 'Star', 'Mesh'], why: 'Terminators stop signals reflecting back down the shared bus cable.' },
{ q: 'In the three-tier model, where do end-user devices plug in?', a: 'Access layer', opts: ['Access layer', 'Distribution layer', 'Core layer', 'Spine layer'], why: 'Access switches connect users; distribution aggregates them; core moves traffic fast between distribution blocks.' },
{ q: 'Branch offices that can only reach each other through HQ form a…', a: 'Hub-and-spoke', opts: ['Hub-and-spoke', 'Full mesh', 'Ring', 'Spine-leaf'], why: 'Spokes talk to each other through the hub site.' },
{ q: 'What is the biggest weakness of a star topology?', a: 'The central device', opts: ['The central device', 'Too many cables between nodes', 'Needs terminators', 'Hard to add devices'], why: 'If the central switch fails, every device on it loses connectivity.' }
];
function startQuiz(meta) {
const r = rng(String(Math.random()));
const types = Object.keys(TOPO).sort(() => r() - 0.5).slice(0, 6);
const facts = FACTS.slice().sort(() => r() - 0.5).slice(0, 4);
const qs = types.map((t) => {
const CONF = { star: 'hub', hub: 'star' };
const others = Object.keys(TOPO).filter((k) => k !== t && k !== CONF[t]).sort(() => r() - 0.5).slice(0, 3);
return { kind: 'pic', t, q: 'Name this topology', a: TOPO[t].name, opts: others.map((k) => TOPO[k].name).concat(TOPO[t].name).sort(() => r() - 0.5), why: TOPO[t].why };
}).concat(facts.map((f) => ({ kind: 'fact', q: f.q, a: f.a, opts: f.opts.slice().sort(() => r() - 0.5), why: f.why })));
qs.sort(() => r() - 0.5);
quiz = { meta, qs, at: 0, res: [], picked: null };
view = 'quiz';
log({ type: 'quiz-start' });
}
function quizPick(i) {
if (!quiz || quiz.picked !== null) return;
const q = quiz.qs[quiz.at], ok = q.opts[i] === q.a;
quiz.picked = i; quiz.res.push(ok ? 1 : 0); fx.pick = true; if (!ok) fx.bad = true;
log({ type: quiz.mode === 'ports' ? 'ports-answer' : 'quiz-answer', q: q.key || (q.kind === 'pic' ? 'pic:' + q.t : q.q), picked: q.opts[i], correct: ok });
if (quiz.mode === 'ports') portsRemember(q, ok);
render();
}
function quizNext() {
quiz.at++; quiz.picked = null;
if (quiz.at >= quiz.qs.length) { log({ type: quiz.mode === 'ports' ? 'ports-done' : 'quiz-done', score: quiz.res.filter(Boolean).length }); view = 'quizdone'; }
render(); window.scrollTo(0, 0);
}
function vQuiz() {
const q = quiz.qs[quiz.at], done = quiz.picked !== null;
const prog = '<div class="prog" style="grid-template-columns:repeat(' + quiz.qs.length + ',minmax(0,1fr))">' + quiz.qs.map((x, i) => '<i style="' + (i < quiz.res.length ? 'background:' + (quiz.res[i] ? 'var(--g)' : 'var(--x)') : i === quiz.at ? 'background:var(--ink)' : '') + '"></i>').join('') + '</div>';
const opts = q.opts.map((o, i) => {
let cls = 'opt';
if (done && o === q.a) cls += ' right';
else if (done && i === quiz.picked) cls += ' wrong shake';
return '<button class="' + cls + '" data-a="qpick" data-v="' + i + '"' + (done ? ' aria-disabled="true"' : '') + '>' + o + '</button>';
}).join('');
const fb = done ? '<div class="hintbox" style="margin-top:12px"><b>' + (quiz.res[quiz.res.length - 1] ? 'Correct. ' : 'It\'s ' + q.a + '. ') + '</b>' + (q.card ? (q.note || '') + q.card : q.why) + '</div><button class="cta" style="margin-top:12px" data-a="qnext">' + (quiz.at + 1 < quiz.qs.length ? 'Next' : 'See results') + '</button>' : '';
const ports = quiz.mode === 'ports';
return topbar(CONFIG.name, ports ? 'PORTS' : 'TOPOLOGY', ports ? 'ports' : 'quiz') + prog +
'<div class="pad"><div class="lbl" style="margin-top:12px">Question ' + (quiz.at + 1) + ' of ' + quiz.qs.length + (q.again ? ' · <span style="color:var(--warn)">missed last time</span>' : '') + '</div><div class="q" style="font-size:20px;margin-top:4px">' + q.q + '</div>' +
(q.kind === 'pic' ? '<div class="topobox">' + topoSvg(q.t) + '</div>' : '') +
'<div class="opts">' + opts + '</div>' + fb + '<div style="height:24px"></div></div>';
}
function vQuizDone() {
const sc = quiz.res.filter(Boolean).length;
const grid = '<div class="grid" style="flex-wrap:wrap">' + quiz.res.map((r, i) => '<i class="bounce" style="width:26px;height:26px;animation-delay:' + i * 60 + 'ms;background:' + (r ? 'var(--g)' : 'var(--x)') + '"></i>').join('') + '</div>';
const missed = quiz.qs.filter((q, i) => !quiz.res[i]);
const ports = quiz.mode === 'ports';
const head = ports ? (sc === quiz.qs.length ? 'Port master.' : sc >= 7 ? 'Solid recall.' : 'Keep drilling.') : (sc === quiz.qs.length ? 'Topology pro.' : sc >= 7 ? 'Solid layout.' : 'Keep mapping.');
return topbar('Results') + '<div class="pad done"><h1>' + head + '</h1><div class="sub">' + sc + ' of ' + quiz.qs.length + ' correct</div>' + grid +
(missed.length ? '<table><thead><tr><th>Review</th></tr></thead><tbody>' + missed.map((q) => '<tr><td><b>' + q.a + '</b> — ' + q.why + '</td></tr>').join('') + '</tbody></table>' : '') +
(ports && missed.length ? '<div class="lbl" style="text-align:center">The ones you missed come back first next round.</div>' : '') +
'<div class="stack2"><button class="cta go" data-a="share" data-v="quiz">Share result</button><button class="ghost" data-a="play" data-m="' + (ports ? 'ports' : 'quiz') + '" data-k="random">New round</button>' + (ports ? '<button class="ghost" data-a="portslearn">Learn the ports</button>' : '') + '<button class="ghost" data-a="home">Home</button></div><div id="copyhost"></div></div>';
}

