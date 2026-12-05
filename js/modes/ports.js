/* Mode: Ports & Protocols (Sprint 7, first cut: a 10-question round on the quiz screens) */
/* ---------- Ports ---------- */
/* Network+ N10-009 objective 1.4, checked against Professor Messer's 1.4 lesson (Dec 4, 2026).
   [name, port(s), TCP/UDP or '' when it isn't one clean answer, what it's for]. Same list as home-relay's /quiz ports. */
const PORTS = [
['FTP', '20, 21', 'TCP', 'File transfer: 21 is control, 20 is data.'],
['SSH / SFTP', '22', 'TCP', 'Encrypted remote shell; SFTP is file transfer over SSH.'],
['Telnet', '23', 'TCP', 'Unencrypted remote shell. Replace it with SSH.'],
['SMTP', '25', 'TCP', 'Sending mail between mail servers.'],
['DNS', '53', '', 'Name resolution: UDP for queries, TCP for zone transfers.'],
['DHCP', '67, 68', 'UDP', 'Automatic IP addressing: 67 is the server, 68 the client.'],
['TFTP', '69', 'UDP', 'Simple file transfer with no login (switch firmware, PXE).'],
['HTTP', '80', 'TCP', 'Unencrypted web.'],
['NTP', '123', 'UDP', 'Time sync. Kerberos logins fail when clocks drift.'],
['SNMP', '161, 162', 'UDP', 'Network monitoring: 161 for queries, 162 for traps.'],
['LDAP', '389', 'TCP', 'Directory lookups, like Active Directory.'],
['HTTPS', '443', 'TCP', 'Encrypted web (HTTP over TLS).'],
['SMB', '445', 'TCP', 'Windows file and printer sharing (also called CIFS).'],
['Syslog', '514', 'UDP', 'Sending logs to a central log server.'],
['SMTP over TLS', '587', 'TCP', 'Mail submission from a client, encrypted.'],
['LDAPS', '636', 'TCP', 'LDAP over TLS: encrypted directory lookups.'],
['SQL Server', '1433', 'TCP', 'Microsoft SQL Server database.'],
['RDP', '3389', 'TCP', 'Remote Desktop to Windows.'],
['SIP', '5060, 5061', '', 'VoIP call setup; 5061 is SIP over TLS.']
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
/* Every possible question, keyed, so a missed one can come back in a later round. */
function portBank() {
const out = {}, names = PORTS.map((p) => p[0]), nums = PORTS.map((p) => p[1]);
const pickWrong = (r, right, pool) => pool.filter((x) => x !== right).sort(() => r() - 0.5).slice(0, 3);
PORTS.forEach(([name, num, proto, what]) => {
const r = rng('ports-' + name), why = name + ': ' + num + (proto ? ' ' + proto : '') + '. ' + what;
out['n2p:' + name] = { kind: 'fact', q: name + ' uses which port?', a: num, opts: pickWrong(r, num, nums).concat(num), why };
out['p2n:' + name] = { kind: 'fact', q: 'Port ' + num + ' belongs to which protocol?', a: name, opts: pickWrong(r, name, names).concat(name), why };
if (proto) out['tu:' + name] = { kind: 'fact', q: name + ' (' + num + ') runs over…', a: proto, opts: ['TCP', 'UDP', 'Both TCP and UDP', 'ICMP'], why: why + (proto === 'TCP' ? ' TCP: connection-oriented, reliable.' : ' UDP: connectionless, no handshake.') };
});
out['tu:DNS'] = { kind: 'fact', q: 'DNS (53) runs over…', a: 'Both TCP and UDP', opts: ['TCP', 'UDP', 'Both TCP and UDP', 'ICMP'], why: 'DNS queries use UDP 53; zone transfers and large answers use TCP 53.' };
PORT_SCEN.forEach(([id, q, opts, why]) => { out['sc:' + id] = { kind: 'fact', q, a: opts[0], opts: opts.slice(), why }; });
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
