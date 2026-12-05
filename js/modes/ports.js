/* Mode: Ports & Protocols (Sprint 7, first cut: a 10-question round on the quiz screens) */
/* ---------- Ports ---------- */
/* Network+ N10-009 objective 1.4, checked against Professor Messer's 1.4 lesson (Dec 4, 2026).
   [name, port(s), TCP/UDP or '' when it isn't one clean answer, what it's for, full name, area of work]. Same list as home-relay's /quiz ports. */
const PORTS = [
['FTP', '20, 21', 'TCP', 'File transfer: 21 is control, 20 is data.', 'File Transfer Protocol', 'Files · web hosting and older file drops'],
['SSH / SFTP', '22', 'TCP', 'Encrypted remote shell; SFTP is file transfer over SSH.', 'Secure Shell / SSH File Transfer Protocol', 'Remote access · network and Linux admins on switch, router and server command lines'],
['Telnet', '23', 'TCP', 'Unencrypted remote shell. Replace it with SSH.', 'Telnet (Teletype Network)', 'Remote access · old network gear; turn it off where you find it'],
['SMTP', '25', 'TCP', 'Sending mail between mail servers.', 'Simple Mail Transfer Protocol', 'Email · mail servers and relays (Exchange, Microsoft 365)'],
['DNS', '53', '', 'Name resolution: UDP for queries, TCP for zone transfers.', 'Domain Name System', 'Network basics · every network; first thing to check when "the internet is down"'],
['DHCP', '67, 68', 'UDP', 'Automatic IP addressing: 67 is the server, 68 the client.', 'Dynamic Host Configuration Protocol', 'Network basics · every LAN; help desk sees it fail as 169.254.x.x addresses'],
['TFTP', '69', 'UDP', 'Simple file transfer with no login (switch firmware, PXE).', 'Trivial File Transfer Protocol', 'Files · network team: switch and router firmware, config backups, PXE imaging'],
['HTTP', '80', 'TCP', 'Unencrypted web.', 'Hypertext Transfer Protocol', 'Web · web servers and old intranet sites'],
['NTP', '123', 'UDP', 'Time sync. Kerberos logins fail when clocks drift.', 'Network Time Protocol', 'Network basics · domain controllers and network gear; Active Directory depends on it'],
['SNMP', '161, 162', 'UDP', 'Network monitoring: 161 for queries, 162 for traps.', 'Simple Network Management Protocol', 'Monitoring · NOC and monitoring tools polling switches, routers and printers'],
['LDAP', '389', 'TCP', 'Directory lookups, like Active Directory.', 'Lightweight Directory Access Protocol', 'Directory · identity and access (IAM), Active Directory lookups'],
['HTTPS', '443', 'TCP', 'Encrypted web (HTTP over TLS).', 'Hypertext Transfer Protocol Secure', 'Web · every website, SaaS app and SSO sign-in page'],
['SMB', '445', 'TCP', 'Windows file and printer sharing (also called CIFS).', 'Server Message Block', 'Files · Windows file servers, mapped drives and shared printers; daily help desk tickets'],
['Syslog', '514', 'UDP', 'Sending logs to a central log server.', 'System Logging Protocol', 'Monitoring and logs · network team and security (SIEM) collecting device logs'],
['SMTP over TLS', '587', 'TCP', 'Mail submission from a client, encrypted.', 'Simple Mail Transfer Protocol, submission with TLS', 'Email · mail apps, and printers or scanners that send email'],
['LDAPS', '636', 'TCP', 'LDAP over TLS: encrypted directory lookups.', 'Lightweight Directory Access Protocol over TLS', 'Directory · IAM: apps signing users in against Active Directory securely'],
['SQL Server', '1433', 'TCP', 'Microsoft SQL Server database.', 'Microsoft SQL Server (Tabular Data Stream)', 'Database · DBAs and app support teams'],
['RDP', '3389', 'TCP', 'Remote Desktop to Windows.', 'Remote Desktop Protocol', 'Remote access · help desk and sysadmins connecting to Windows PCs and servers'],
['SIP', '5060, 5061', '', 'VoIP call setup; 5061 is SIP over TLS.', 'Session Initiation Protocol', 'Voice · VoIP phones and call servers (telecom team)']
];
const PORT_SCEN = [
['rdp', 'A user can\'t connect with Remote Desktop through the firewall. Which port must it allow?', ['TCP 3389', 'TCP 443', 'TCP 22', 'TCP 445'], 'RDP listens on TCP 3389.'],
['dns', 'Users can reach sites by IP but not by name. Which port might the firewall be blocking?', ['53', '80', '67', '123'], 'Failing only by name points at DNS, port 53 (UDP for queries).'],
['apipa', 'New PCs keep getting 169.254.x.x addresses. Which ports does the service they can\'t reach use?', ['UDP 67/68', 'UDP 53', 'UDP 123', 'UDP 161'], '169.254 (APIPA) means no DHCP answer. DHCP is UDP 67 (server) and 68 (client).'],
['ntp', 'Server clocks drift and Kerberos logins start failing. Which port does the time server need open?', ['UDP 123', 'UDP 514', 'UDP 161', 'TCP 389'], 'NTP is UDP 123. Kerberos fails when clocks are more than about 5 minutes apart.'],
['syslog', 'Switches should send their logs to a central server. Which port does it listen on?', ['UDP 514', 'UDP 161', 'UDP 162', 'UDP 123'], 'Syslog is UDP 514. SNMP (161/162) is a different job.'],
['trap', 'Switches push SNMP alerts (traps) to the monitoring server. Which port receives them?', ['UDP 162', 'UDP 161', 'UDP 514', 'TCP 25'], 'Traps go to UDP 162; polling uses UDP 161.'],
['telnet', 'Telnet must be replaced with an encrypted remote shell. Which port will that use?', ['TCP 22', 'TCP 23', 'TCP 443', 'TCP 3389'], 'SSH on TCP 22 replaces Telnet (TCP 23, plain text).'],
['ldaps', 'An app must query Active Directory over an encrypted connection. Which port?', ['TCP 636', 'TCP 389', 'TCP 445', 'TCP 443'], 'LDAPS is TCP 636; plain LDAP is 389.'],
['smb', 'Mapped drives to a Windows file server fail through a new firewall. Which port must be open?', ['TCP 445', 'TCP 21', 'TCP 3389', 'TCP 1433'], 'Windows file sharing (SMB/CIFS) uses TCP 445.'],
['submit', 'A mail client sends mail through the company server with TLS. Which port does it connect to?', ['TCP 587', 'TCP 25', 'TCP 443', 'TCP 389'], 'Clients submit mail on TCP 587; 25 is server-to-server SMTP.'],
['sql', 'A web app can\'t reach its Microsoft SQL Server database. Which port should you check?', ['TCP 1433', 'TCP 445', 'TCP 389', 'TCP 3389'], 'Microsoft SQL Server listens on TCP 1433.'],
['sip', 'VoIP phones can\'t register with the call server. Which ports carry SIP?', ['5060/5061', '3389', '123', '69'], 'SIP uses 5060, and 5061 when it\'s encrypted with TLS.'],
['tftp', 'A switch pulls its firmware from a TFTP server. Which port must be reachable?', ['UDP 69', 'TCP 21', 'TCP 22', 'TCP 20'], 'TFTP is UDP 69, with no login, so keep it on trusted networks.']
];
const SCEN_PROTO = { rdp: 'RDP', dns: 'DNS', apipa: 'DHCP', ntp: 'NTP', syslog: 'Syslog', trap: 'SNMP', telnet: 'SSH / SFTP', ldaps: 'LDAPS', smb: 'SMB', submit: 'SMTP over TLS', sql: 'SQL Server', sip: 'SIP', tftp: 'TFTP' };
/* The full card shown after every answer: protocol, port, TCP/UDP, use and where you meet it at work. */
function portCard(name) {
const p = PORTS.find((x) => x[0] === name), [area, who] = p[5].split(' · ');
const row = (k, v) => '<div style="display:flex;gap:10px;padding:3px 0"><span class="lbl" style="min-width:76px">' + k + '</span><span style="flex:1">' + v + '</span></div>';
return '<div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--line)">' + row('Protocol', '<b>' + p[0] + '</b> · ' + p[4]) + row('Port', '<b>' + p[1] + '</b>') + row('TCP/UDP', p[2] || 'TCP + UDP') + row('Use', p[3]) + row('Area', '<b>' + area + '</b> · ' + who) + '</div>';
}
/* Every possible question, keyed, so a missed one can come back in a later round. */
function portBank() {
const out = {}, names = PORTS.map((p) => p[0]), nums = PORTS.map((p) => p[1]);
const pickWrong = (r, right, pool) => pool.filter((x) => x !== right).sort(() => r() - 0.5).slice(0, 3);
PORTS.forEach(([name, num, proto, what]) => {
const card = portCard(name);
const r = rng('ports-' + name), why = name + ': ' + num + (proto ? ' ' + proto : '') + '. ' + what;
out['n2p:' + name] = { kind: 'fact', q: name + ' uses which port?', a: num, opts: pickWrong(r, num, nums).concat(num), why, card };
out['p2n:' + name] = { kind: 'fact', q: 'Port ' + num + ' belongs to which protocol?', a: name, opts: pickWrong(r, name, names).concat(name), why, card };
if (proto) out['tu:' + name] = { kind: 'fact', q: name + ' (' + num + ') runs over…', a: proto, opts: ['TCP', 'UDP', 'Both TCP and UDP', 'ICMP'], why: why + (proto === 'TCP' ? ' TCP: connection-oriented, reliable.' : ' UDP: connectionless, no handshake.'), note: proto === 'TCP' ? 'TCP: connection-oriented, reliable.' : 'UDP: connectionless, no handshake.', card };
});
out['tu:DNS'] = { kind: 'fact', q: 'DNS (53) runs over…', a: 'Both TCP and UDP', opts: ['TCP', 'UDP', 'Both TCP and UDP', 'ICMP'], why: 'DNS queries use UDP 53; zone transfers and large answers use TCP 53.', note: 'Queries use UDP; zone transfers and large answers use TCP.', card: portCard('DNS') };
PORT_SCEN.forEach(([id, q, opts, why]) => { out['sc:' + id] = { kind: 'fact', q, a: opts[0], opts: opts.slice(), why, note: why, card: portCard(SCEN_PROTO[id]) }; });
Object.keys(out).forEach((k) => { out[k].key = k; });
return out;
}
const portsMissed = () => (store.get().portsMissed || []).filter((k) => portBank()[k]);
/* 10 questions: up to 4 you missed last time first, then fresh ones, at least 2 scenarios. */
function startPorts(meta) {
const r = rng(String(Math.random())), bank = portBank(), keys = Object.keys(bank);
const missed = portsMissed().slice(0, 4);
const scen = keys.filter((k) => k.startsWith('sc:') && !missed.includes(k)).sort(() => r() - 0.5).slice(0, 2);
const rest = keys.filter((k) => !missed.includes(k) && !scen.includes(k)).sort(() => r() - 0.5).slice(0, 10 - missed.length - scen.length);
const later = scen.concat(rest).sort(() => r() - 0.5);
const qs = missed.concat(later).map((k) => Object.assign({}, bank[k], { opts: bank[k].opts.slice().sort(() => r() - 0.5), again: missed.includes(k) }));
quiz = { meta, qs, at: 0, res: [], picked: null, mode: 'ports' };
view = 'quiz';
log({ type: 'ports-start', again: missed.length });
}
/* Right answers drop off the missed list; wrong ones go on it (newest last, at most 12). */
function portsRemember(q, ok) {
const m = portsMissed().filter((k) => k !== q.key);
if (!ok) m.push(q.key);
store.set('portsMissed', m.slice(-12));
}

/* ---------- Learn the ports (cheat sheet: groups, safe pairs, TCP vs UDP, firewall) ---------- */
const PORT_GROUPS = [
['Web', ['HTTP', 'HTTPS']],
['Email', ['SMTP', 'SMTP over TLS']],
['Remote access', ['SSH / SFTP', 'Telnet', 'RDP']],
['Files', ['FTP', 'TFTP', 'SMB']],
['Directory', ['LDAP', 'LDAPS']],
['Network basics', ['DNS', 'DHCP', 'NTP']],
['Monitoring and logs', ['SNMP', 'Syslog']],
['Database and voice', ['SQL Server', 'SIP']]
];
const PORT_PAIRS = [['Telnet', '23', 'SSH', '22'], ['HTTP', '80', 'HTTPS', '443'], ['LDAP', '389', 'LDAPS', '636'], ['FTP', '20, 21', 'SFTP', '22'], ['SMTP', '25', 'SMTP over TLS', '587'], ['SIP', '5060', 'SIP over TLS', '5061']];
const portRow = (name) => PORTS.find((p) => p[0] === name);
function tcpUdpSvg() {
const arrow = (x1, y1, x2, y2, label, d) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="var(--ink)" stroke-width="2" marker-end="url(#ah)" class="draw" style="animation-delay:' + d + 'ms"/><text x="' + ((x1 + x2) / 2) + '" y="' + ((y1 + y2) / 2 - 5) + '" text-anchor="middle" font-size="10" font-weight="800" fill="var(--ink)">' + label + '</text>';
const lane = (x, t) => '<text x="' + x + '" y="16" text-anchor="middle" font-size="13" font-weight="800" fill="var(--acc-t)">' + t + '</text><rect x="' + (x - 62) + '" y="26" width="34" height="22" rx="5" fill="var(--g2)"/><text x="' + (x - 45) + '" y="41" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">PC</text><rect x="' + (x + 28) + '" y="26" width="34" height="22" rx="5" fill="var(--g2)"/><text x="' + (x + 45) + '" y="41" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">SERVER</text><line x1="' + (x - 45) + '" y1="50" x2="' + (x - 45) + '" y2="190" stroke="var(--line)" stroke-width="2"/><line x1="' + (x + 45) + '" y1="50" x2="' + (x + 45) + '" y2="190" stroke="var(--line)" stroke-width="2"/>';
return '<svg viewBox="0 0 320 200" class="topo" role="img" aria-label="TCP does a three-way handshake before data; UDP just sends">' +
'<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--ink)"/></marker></defs>' +
lane(80, 'TCP') + arrow(35, 70, 125, 82, 'SYN', 100) + arrow(125, 98, 35, 110, 'SYN-ACK', 300) + arrow(35, 126, 125, 138, 'ACK', 500) + arrow(35, 160, 125, 172, 'data ✓', 700) +
lane(240, 'UDP') + arrow(195, 70, 285, 82, 'data', 200) + arrow(195, 104, 285, 116, 'data', 400) + arrow(195, 138, 285, 150, 'data', 600) +
'<text x="240" y="184" text-anchor="middle" font-size="10" font-weight="700" fill="var(--mute)">no handshake, no receipt</text></svg>';
}
function firewallSvg() {
const srv = [['Web', 'TCP 443', 30], ['Mail', 'TCP 587', 70], ['Files', 'TCP 445', 110], ['Domain ctrl', 'TCP 389 / 636', 150], ['DNS', 'UDP 53', 190]];
let s = '<svg viewBox="0 0 320 220" class="topo" role="img" aria-label="A PC reaches servers through a firewall, one open port per service">' +
'<rect x="10" y="95" width="46" height="30" rx="5" fill="var(--g2)" class="nodepop"/><text x="33" y="114" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">PC</text>' +
'<text x="129" y="12" text-anchor="middle" font-size="9" font-weight="800" fill="var(--warn)">FIREWALL</text><rect x="120" y="18" width="18" height="196" rx="3" fill="var(--warn)" opacity=".85"/>';
srv.forEach(([n, p, y], i) => {
s += '<line x1="56" y1="110" x2="232" y2="' + (y + 12) + '" stroke="var(--ink)" stroke-width="2" class="draw" style="animation-delay:' + (150 + i * 120) + 'ms"/>' +
'<rect x="119" y="' + (110 + (y + 12 - 110) * 73 / 176 - 6).toFixed(1) + '" width="20" height="12" rx="2" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.5"/>' +
'<rect x="232" y="' + y + '" width="80" height="26" rx="5" fill="var(--soft)" stroke="var(--ink)" stroke-width="2" class="nodepop" style="animation-delay:' + i * 60 + 'ms"/>' +
'<text x="272" y="' + (y + 11) + '" text-anchor="middle" font-size="9" font-weight="800" fill="var(--ink)">' + n + '</text><text x="272" y="' + (y + 22) + '" text-anchor="middle" font-size="9" font-weight="700" fill="var(--acc-t)">' + p + '</text>';
});
return s + '</svg>';
}
function vPortsLearn() {
const chip = (name) => { const p = portRow(name); return '<div style="display:flex;align-items:baseline;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)"><b style="font-size:20px;min-width:96px;color:var(--acc-t)">' + p[1] + '</b><span style="flex:1"><b>' + p[0] + '</b>' + (p[2] ? ' <span class="lbl">' + p[2] + '</span>' : '') + '<br><small style="color:var(--mute)">' + p[3] + '</small></span></div>'; };
const groups = PORT_GROUPS.map(([g, names]) => '<div class="hintbox" style="margin-top:10px"><div class="lbl" style="text-transform:uppercase;letter-spacing:.04em">' + g + '</div>' + names.map(chip).join('') + '</div>').join('');
const pairs = '<table><thead><tr><th>Plain text</th><th></th><th>Secure version</th></tr></thead><tbody>' + PORT_PAIRS.map(([a, ap, b, bp]) => '<tr><td>' + a + ' <b>' + ap + '</b></td><td style="color:var(--acc-t)">→</td><td>' + b + ' <b>' + bp + '</b></td></tr>').join('') + '</tbody></table>';
return topbar(CONFIG.name, 'PORTS', 'ports') + '<div class="pad">' +
'<h1 style="margin:14px 0 2px">Learn the ports</h1><div class="lbl">The Network+ list (N10-009, objective 1.4), grouped by job. Learn the groups, not 19 random numbers.</div>' +
'<h3 class="sec">1 · Ports by job</h3>' + groups +
'<h3 class="sec">2 · Unsafe → safe pairs</h3><p class="secsub">The exam asks for the secure alternative. Each plain-text protocol has an encrypted partner.</p>' + pairs +
'<h3 class="sec">3 · TCP or UDP?</h3><div class="topobox">' + tcpUdpSvg() + '</div>' +
'<div class="hintbox"><b>TCP</b> shakes hands first and confirms delivery: use it when the data must arrive intact (web, email, files, remote access, directory, databases).<br><b>UDP</b> just sends: small, fast, a lost packet is fine or retried (DNS lookups, DHCP, NTP, SNMP, Syslog, TFTP).</div>' +
'<h3 class="sec">4 · How the scenario questions think</h3><div class="topobox">' + firewallSvg() + '</div>' +
'<div class="hintbox">A firewall opens one door per service. "Users can\'t reach X" questions are really "which door is closed?" Name the service, then its port. Names fail but IPs work? DNS 53. 169.254 addresses? DHCP 67/68.</div>' +
'<div class="stack2" style="margin-top:18px"><button class="cta go" data-a="play" data-m="ports" data-k="random">Start a round</button><button class="ghost" data-a="home">Home</button></div><div style="height:24px"></div></div>';
}
