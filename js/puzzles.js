/* Puzzle generators and starter sets */
const RANGES = { any: [8, 30, 'Any /8–/30'], c: [24, 30, '/24–/30'], b: [16, 23, '/16–/23'], a: [8, 15, '/8–/15'] };
const rangeKey = () => RANGES[store.get().range] ? store.get().range : 'any';
function ipFor(r, p) {
/* Big blocks come from 10.0.0.0/8 so the subnet stays inside a private range. */
const o = privIp(r);
if (p < 16) o[0] = 10;
return o;
}
function genFS(r, dow, range) {
const ranges = { 1: [24, 30], 2: [20, 30], 3: [16, 30], 4: [12, 29], 5: [8, 28], 6: [8, 30], 0: [8, 30] };
const [lo, hi] = range || ranges[dow];
const p = ri(r, lo, hi), size = 2 ** (32 - p);
let n = ipInt(ipFor(r, p).join('.'));
const net = Math.floor(n / size) * size;
if (n === net) n += 1; if (n === net + size - 1) n -= 1;
return { ip: intIp(n), p, d: DIFF[dow] };
}
function genBD(r, dow, range) {
const ranges = { 1: [26, 30], 2: [24, 30], 3: [20, 30], 4: [20, 30], 5: [16, 30], 6: [12, 30], 0: [12, 30] };
const [lo, hi] = range || ranges[dow];
for (let guard = 0; guard < 400; guard++) {
const p = ri(r, lo, Math.min(hi, 30)), size = 2 ** (32 - p);
const n = ipInt(ipFor(r, p).join('.')), net = Math.floor(n / size) * size, bc = net + size - 1;
/* Keep the tile windows inside the octets we display, so no label is ambiguous. */
const keep = 2 ** (8 * (4 - bdShown(p)));
if (net % keep < 8 || keep - 1 - (bc % keep) < 9) continue;
const host = net + ri(r, 1, Math.min(size - 2, 2 ** 31));
return { ip: intIp(host), p, d: DIFF[dow] };
}
return { ip: '192.168.1.77', p: 27, d: DIFF[dow] };
}
/* How many leading octets Boundaries hides as a caption (the rest show on each tile). */
function bdShown(p) { return p >= 24 ? 3 : p >= 16 ? 2 : 1; }
const NAMES = ['Sales', 'Eng', 'Ops', 'HR', 'Lab', 'Guests', 'VoIP', 'Mgmt', 'Printers', 'Cams', 'IoT', 'DMZ', 'Finance', 'Design'];
function genFit(r, dow) {
const n = dow === 1 || dow === 2 ? 4 : dow === 3 || dow === 4 ? 5 : 6;
const base = privIp(r); base[3] = 0;
let leaves = [{ s: 0, p: 24 }];
const want = n + ri(r, 1, 3);
let guard = 0;
while (leaves.length < want && guard++ < 200) {
const cand = leaves.filter((l) => l.p < 30 && (l.p < 28 || r() < 0.35));
if (!cand.length) break;
const l = pick(r, cand), half = 2 ** (32 - l.p - 1);
leaves = leaves.filter((x) => x !== l).concat([{ s: l.s, p: l.p + 1 }, { s: l.s + half, p: l.p + 1 }]);
}
const order = leaves.slice().sort(() => r() - 0.5);
const chosen = order.slice(0, n), rest = order.slice(n);
const pool = NAMES.slice().sort(() => r() - 0.5);
let li = 0;
const teams = chosen.map((l) => {
const u = 2 ** (32 - l.p) - 2, below = l.p >= 30 ? 0 : 2 ** (32 - l.p - 1) - 2;
const need = l.p >= 30 ? 2 : ri(r, Math.max(1, below + 1), u);
const name = l.p >= 30 ? 'Link ' + String.fromCharCode(65 + li++) : pool.pop();
return [name, need];
}).sort((a, b) => b[1] - a[1]);
const res = [];
if (dow === 0 || dow === 6 || dow === 5) {
const rv = rest.filter((l) => l.p >= 26 && l.p <= 28);
if (rv.length) { const x = pick(r, rv); res.push({ s: x.s, p: x.p, label: 'Reserved' }); }
}
return { base: base.join('.'), d: DIFF[dow], teams, res };
}
function daily(mode) {
const key = todayKey(), dow = new Date().getDay(), r = rng(key + '|' + mode);
return mode === 'fs' ? genFS(r, dow) : mode === 'bd' ? genBD(r, dow) : mode === 'wire' ? genWire(r, dow) : genFit(r, dow);
}
function randomPuzzle(mode) {
const r = rng(String(Math.random())), dow = ri(r, 0, 6), rg = RANGES[rangeKey()];
return mode === 'fs' ? genFS(r, dow, [rg[0], rg[1]]) : mode === 'bd' ? genBD(r, dow, [rg[0], rg[1]]) : mode === 'wire' ? genWire(r, dow) : genFit(r, dow);
}

/* ---------- Starter puzzles ---------- */
const FS = [
{ ip: '192.168.37.77', p: 27, d: 'Easy' }, { ip: '192.168.1.200', p: 26, d: 'Easy' }, { ip: '10.10.10.10', p: 29, d: 'Medium' },
{ ip: '172.22.118.40', p: 22, d: 'Medium' }, { ip: '10.4.200.13', p: 20, d: 'Hard' }, { ip: '172.16.5.130', p: 25, d: 'Easy' }
];
const FIT = [
{ base: '10.50.8.0', d: 'Easy', teams: [['Sales', 100], ['Eng', 50], ['Ops', 20], ['WAN', 2]], res: [] },
{ base: '192.168.20.0', d: 'Medium', teams: [['Lab', 60], ['Staff', 60], ['Guests', 30], ['Printers', 10], ['Link', 2]], res: [] },
{ base: '172.16.4.0', d: 'Hard', teams: [['HQ', 120], ['Branch', 25], ['VoIP', 25], ['Mgmt', 12], ['Link A', 2], ['Link B', 2]], res: [{ s: 96, p: 27, label: 'Reserved' }] }
];
const TEAMC = ['#5da963', '#007177', '#4b6472', '#005a5f', '#2d3e47', '#6dbf76', '#999999'];

function stagesFor(z) {
const c = calc(z.ip, z.p), pre = c.fixed ? z.ip.split('.').slice(0, c.fixed).join('.') + '.' : '';
const left = 4 - c.fixed;
/* Hints teach the method. Level 2 is a worked example with DIFFERENT numbers, never this puzzle's answer. */
return [
{ label: 'Subnet mask', q: 'Subnet mask for /' + z.p + '?', pre: '', n: 4, ans: intIp(maskInt(z.p)),
h1: 'Write the prefix as that many 1-bits, then 0s. A full octet of 1s is 255. A partly-filled octet adds bit values left to right: 128, 64, 32, 16, 8, 4, 2, 1.',
h2: 'Example (not this puzzle): /19 → two full octets (16 bits), then 3 bits: 128 + 64 + 32 = 224 → 255.255.224.0' },
{ label: 'Network', q: 'Network address?', pre, n: left, ans: intIp(c.net),
h1: 'Find the "interesting" octet, where the mask is not 255 or 0. Block size = 256 − that mask octet. The network is the biggest multiple of the block size that is not above the host\'s octet. Octets after it become 0. On /8, /16 or /24 there is no interesting octet: just zero everything after the prefix.',
h2: 'Example (not this puzzle): 10.1.77.9 /20 → mask 255.255.240.0 → block 16 in the 3rd octet → multiples 48, 64, 80… → 64 → 10.1.64.0' },
{ label: 'Broadcast', q: 'Broadcast address?', pre, n: left, ans: intIp(c.bc),
h1: 'Broadcast = network + block size − 1, using the same block size you used to find the network. Octets after the interesting one become 255. On the line it sits right before the next network: network | first … last | broadcast | next network.',
h2: 'Example (not this puzzle): 10.1.64.0 /20 → block 16 in the 3rd octet → 64 + 16 − 1 = 79 → 10.1.79.255' },
{ label: 'Usable hosts', q: 'How many usable hosts?', pre: '', n: 0, ans: String(c.size - 2),
h1: 'Host bits = 32 − prefix. Usable hosts = 2^(host bits) − 2, because the network and broadcast addresses cannot be assigned.',
h2: 'Example (not this puzzle): /26 → 6 host bits → 2^6 = 64 → 64 − 2 = 62' },
{ label: 'First host', q: 'First usable host?', pre, n: left, ans: intIp(c.net + 1),
h1: 'The first usable host comes right after the network address.', h2: 'Example (not this puzzle): network 10.1.64.0 → first host 10.1.64.1' },
{ label: 'Last host', q: 'Last usable host?', pre, n: left, ans: intIp(c.bc - 1),
h1: 'The last usable host comes right before the broadcast address, not the broadcast itself.', h2: 'Example (not this puzzle): broadcast 10.1.79.255 → last host 10.1.79.254' }
];
}

