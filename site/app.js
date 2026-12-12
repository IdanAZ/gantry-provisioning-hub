'use strict';
/* Gantry · Provisioning Hub — portfolio demo by Idan Azarya. All data is synthetic. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NF = new Intl.NumberFormat('en-US'); const fmt = n => NF.format(n);
const pct = (a, b, d = 1) => b ? (100 * a / b).toFixed(d) + '%' : '–';
const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const quant = (a, q) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
const sum = a => a.reduce((x, y) => x + y, 0);
const P = s => { if (!s) return null; const [d, t = '00:00:00'] = s.split(' '); const [Y, M, D] = d.split('-').map(Number); const [h, m, x] = t.split(':').map(Number); return Date.UTC(Y, M - 1, D, h, m, x || 0); };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const p2 = n => String(n).padStart(2, '0');
const tsOf = ms => { const d = new Date(ms); return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())}`; };
const fT = ms => { if (ms == null) return '–'; const d = new Date(ms); return `${p2(d.getUTCDate())} ${MON[d.getUTCMonth()]} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; };
const fTs = ms => { if (ms == null) return '–'; const d = new Date(ms); return `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())}`; };
const fD = ms => { const d = new Date(ms); return `${p2(d.getUTCDate())} ${MON[d.getUTCMonth()]}`; };
const dur = sec => { if (sec == null || isNaN(sec)) return '–'; sec = Math.max(0, Math.round(sec)); if (sec < 60) return sec + 's'; if (sec < 3600) return Math.floor(sec / 60) + 'm ' + p2(sec % 60) + 's'; if (sec < 86400) return Math.floor(sec / 3600) + 'h ' + p2(Math.floor(sec % 3600 / 60)) + 'm'; return Math.floor(sec / 86400) + 'd ' + Math.floor(sec % 86400 / 3600) + 'h'; };
const ago = ms => { const s = (nowMs() - ms) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago'; return Math.floor(s / 86400) + ' d ago'; };
const I = {
  overview: '<rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="3" rx="1"/><rect x="9" y="7" width="5" height="7" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/>',
  play: '<path d="M5 3.5v9l7-4.5z"/>', pause: '<path d="M5.5 3.5v9M10.5 3.5v9"/>', prev: '<path d="M10 3.5 5.5 8l4.5 4.5"/>', next: '<path d="M6 3.5 10.5 8 6 12.5"/>',
  events: '<path d="M2.5 4.5h11M2.5 8h7M2.5 11.5h9"/><circle cx="12.5" cy="8" r="1.4"/>', queue: '<rect x="2.5" y="2.5" width="11" height="3" rx="1"/><rect x="2.5" y="6.5" width="11" height="3" rx="1"/><rect x="2.5" y="10.5" width="11" height="3" rx="1"/>',
  approve: '<path d="M3 8.5 6.2 11.5 13 4.5"/>', plug: '<path d="M6 2v3.5M10 2v3.5M4.5 5.5h7v2.5a3.5 3.5 0 0 1-7 0zM8 11.5V14"/>', rules: '<rect x="2.5" y="2.5" width="11" height="11" rx="1"/><path d="M2.5 6.2h11M6.2 2.5v11"/>',
  recon: '<path d="M4 3v6.5a2.5 2.5 0 0 0 2.5 2.5H12"/><path d="M10 10l2 2-2 2"/><circle cx="4" cy="3" r="1.3"/><circle cx="12" cy="4" r="1.3"/><path d="M12 5.3v3"/>',
  audit: '<path d="M8 1.8 3 3.8v4c0 3.2 2.2 5.4 5 6.4 2.8-1 5-3.2 5-6.4v-4z"/><path d="M6 8l1.5 1.5L10.5 6.5"/>', db: '<ellipse cx="8" cy="3.8" rx="5" ry="1.8"/><path d="M3 3.8v8.4c0 1 2.2 1.8 5 1.8s5-.8 5-1.8V3.8M3 8c0 1 2.2 1.8 5 1.8S13 9 13 8"/>',
  info: '<circle cx="8" cy="8" r="6.2"/><path d="M8 7.2v4M8 4.9v.1"/>', users: '<circle cx="6" cy="5.5" r="2.3"/><path d="M2 13c.4-2.3 2-3.6 4-3.6s3.6 1.3 4 3.6M10.5 3.4a2.2 2.2 0 0 1 0 4.3M12 9.6c1.2.5 1.9 1.7 2 3.2"/>',
  refresh: '<path d="M13 3.5v3h-3M3 12.5v-3h3"/><path d="M12.6 6.5A5 5 0 0 0 3.6 5.2M3.4 9.5a5 5 0 0 0 9 1.3"/>', x: '<path d="M4 4l8 8M12 4l-8 8"/>', warn: '<path d="M8 2 1.8 13h12.4z"/><path d="M8 6.5v3M8 11.3v.1"/>',
  clock: '<circle cx="8" cy="8" r="6"/><path d="M8 4.8V8l2.2 1.5"/>', arrow: '<path d="M3 8h10M9.5 4.5 13 8l-3.5 3.5"/>', dl: '<path d="M8 2.5v8M4.8 7.5 8 10.7l3.2-3.2M3 13.5h10"/>', search: '<circle cx="7" cy="7" r="4.3"/><path d="m10.2 10.2 3.3 3.3"/>',
  plus: '<path d="M8 3v10M3 8h10"/>', retry: '<path d="M3 8a5 5 0 1 0 1.5-3.6M3 2.5v2.8h2.8"/>', link: '<path d="M6.5 9.5l3-3M7 4.5l1-1a2.8 2.8 0 0 1 4 4l-1 1M9 11.5l-1 1a2.8 2.8 0 0 1-4-4l1-1"/>', book: '<path d="M3 3h4a1.5 1.5 0 0 1 1.5 1.5V13 M13 3H9.5A1.5 1.5 0 0 0 8 4.5M3 3v9h5M13 3v9H8"/>',
  ticket: '<path d="M2.5 5.5V4h11v1.5a1.5 1.5 0 0 0 0 3V12h-11V8.5a1.5 1.5 0 0 0 0-3z"/><path d="M9.5 4v8" stroke-dasharray="1.5 1.5"/>', shield: '<path d="M8 1.8 3 3.8v4c0 3.2 2.2 5.4 5 6.4 2.8-1 5-3.2 5-6.4v-4z"/>', check: '<path d="M3 8.5 6.2 11.5 13 4.5"/>'
};
const ic = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 16 16" aria-hidden="true">${I[n] || ''}</svg>`;

/* ---------- data ---------- */
const D = { ok: false };
const SYSCOL = { DIR: '#3A3630', MAIL: '#2D5986', VPN: '#47607A', CLM: '#B8470F', CRM: '#7A5C1E', ERP: '#2A6E46', DWH: '#5C4A8A', GIT: '#4B4B4B', PAS: '#6E4B2E', BDG: '#80705C' };
const ETYPE = { joiner: 'Joiner', mover: 'Mover', leaver: 'Leaver', attribute_change: 'Attribute change' };
const ETAG = { joiner: 'j', mover: 'm', leaver: 'l', attribute_change: 'a' };
function rows(t) { const { c, r } = D.raw[t]; return r.map(x => Object.fromEntries(c.map((k, i) => [k, x[i]]))); }
async function loadData() {
  const r = await fetch('data/bundle.json?v=3'); if (!r.ok) throw new Error('HTTP ' + r.status);
  D.raw = await r.json(); D.NOW = P(D.raw.now); D.org = D.raw.org;
  D.systems = rows('systems'); D.sys = Object.fromEntries(D.systems.map(s => [s.system_id, s]));
  D.ents = rows('entitlements').map(e => ({ ...e, sensitive: e.sensitive === true || e.sensitive === 'True' || e.sensitive === 1 })); D.ent = Object.fromEntries(D.ents.map(e => [e.ent_id, e]));
  D.rules = rows('birthright_rules');
  D.workers = rows('workers'); D.accounts = rows('accounts'); D.aents = rows('account_entitlements');
  D.events = rows('hr_events'); D.ops = rows('provisioning_ops').map(o => ({ ...o, attempts: +o.attempts }));
  D.approvals = rows('approvals'); D.recon = rows('recon_findings'); D.audit = rows('audit_log').map(a => ({ ...a, seq: +a.seq }));
  D.baseAuditN = D.audit.length;
  applySession(); reindex(); D.ok = true;
}
function reindex() {
  D.w = Object.fromEntries(D.workers.map(w => [w.worker_id, w]));
  D.ev = Object.fromEntries(D.events.map(e => [e.event_id, e]));
  D.op = Object.fromEntries(D.ops.map(o => [o.op_id, o]));
  D.acc = Object.fromEntries(D.accounts.map(a => [a.account_id, a]));
  D.accBy = {}; D.accounts.forEach(a => { if (a.worker_id) D.accBy[a.worker_id + '|' + a.system_id] = a; });
  D.entsBy = {}; D.aents.forEach(x => (D.entsBy[x.account_id] ||= []).push(x));
  D.opsBy = {}; D.ops.forEach(o => (D.opsBy[o.event_id] ||= []).push(o));
  const opEv = Object.fromEntries(D.ops.map(o => [o.op_id, o.event_id])), apEv = Object.fromEntries(D.approvals.map(a => [a.approval_id, a.event_id]));
  D.audit.forEach(a => { if (!a.ref) a.ref = opEv[a.object_id] || apEv[a.object_id] || a.object_id; });
}
const wName = id => { const w = D.w[id]; return w ? w.first_name + ' ' + w.last_name : (id || '—'); };
const sysName = id => D.sys[id]?.name || id;
const sysChip = id => `<span class="sys"><i style="background:${SYSCOL[id] || '#555'}">${esc(id)}</i>${esc(sysName(id))}</span>`;
const entName = id => D.ent[id]?.name || id;
function evStatusBadge(s) { return { completed: '<span class="bdg ok">Completed</span>', in_progress: '<span class="bdg in run">In progress</span>', awaiting_approval: '<span class="bdg wa">Awaiting approval</span>', needs_attention: '<span class="bdg er">Needs attention</span>', scheduled: '<span class="bdg mu">Scheduled</span>' }[s] || `<span class="bdg mu">${esc(s)}</span>`; }
function opStatusBadge(s) { return { succeeded: '<span class="bdg ok">Succeeded</span>', queued: '<span class="bdg mu">Queued</span>', running: '<span class="bdg in run">Running</span>', retrying: '<span class="bdg wa run">Retrying</span>', dead_letter: '<span class="bdg dl">Dead letter</span>', awaiting_approval: '<span class="bdg wa">Awaiting approval</span>', waiting_on_ticket: '<span class="bdg in">Ticket open</span>', cancelled: '<span class="bdg mu">Cancelled</span>', blocked: '<span class="bdg mu">Connector paused</span>' }[s] || `<span class="bdg mu">${esc(s)}</span>`; }
const ACT = { create: 'Create account', update: 'Update attributes', disable: 'Disable account', grant: 'Grant', revoke: 'Revoke', ticket: 'Manual ticket' };
const actLabel = o => (o.action === 'grant' || o.action === 'revoke' ? ACT[o.action] + ' ' + entName(o.ent_id) : o.action === 'ticket' ? 'Ticket: ' + (o.ent_id ? 'grant ' + entName(o.ent_id) : 'manual change') : ACT[o.action] || o.action);

/* ---------- session state (localStorage) ---------- */
const LSK = 'gantry.v1';
let L = null;
function lsLoad() { try { L = JSON.parse(localStorage.getItem(LSK)) || null; } catch { L = null; } if (!L || L.v !== 1) L = { v: 1, t0: Date.now(), events: [], ops: [], approvals: [], workers: [], fx: [], opP: {}, apP: {}, rcP: {}, paused: {}, audit: [], n: 0, scn: {}, recRun: null }; if (Date.now() - L.t0 > 6 * 3600e3) L.t0 = Date.now() - 6 * 3600e3; }
let saveT = 0; function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(LSK, JSON.stringify(L)); } catch (e) { console.warn('save failed', e); } }, 120); }
const nowMs = () => (D.NOW || 0) + Math.max(0, Date.now() - L.t0);
const nowTs = () => tsOf(nowMs());
const nid = p => p + String(++L.n).padStart(4, '0');
function applySession() {
  D.workers.push(...L.workers); D.events.push(...L.events); D.ops.push(...L.ops); D.approvals.push(...L.approvals);
  for (const o of D.ops) if (L.opP[o.op_id]) Object.assign(o, L.opP[o.op_id]);
  for (const a of D.approvals) if (L.apP[a.approval_id]) Object.assign(a, L.apP[a.approval_id]);
  for (const f of D.recon) if (L.rcP[f.finding_id]) Object.assign(f, L.rcP[f.finding_id]);
  const accIx = Object.fromEntries(D.accounts.map(a => [a.account_id, a]));
  for (const fx of L.fx) applyFx(fx, accIx);
  D.audit.push(...L.audit);
}
function applyFx(fx, accIx) {
  if (fx.t === 'acc') { D.accounts.push(fx.a); accIx[fx.a.account_id] = fx.a; }
  else if (fx.t === 'accp') { const a = accIx[fx.id]; if (a) Object.assign(a, fx.p); }
  else if (fx.t === 'wp') { const w = D.workers.find(x => x.worker_id === fx.id); if (w) Object.assign(w, fx.p); }
  else if (fx.t === 'grant') D.aents.push(fx.g);
  else if (fx.t === 'revoke') { const i = D.aents.findIndex(x => x.account_id === fx.account_id && x.ent_id === fx.ent_id); if (i >= 0) D.aents.splice(i, 1); }
}
function fx(f) { L.fx.push(f); applyFx(f, D.acc); reindex(); save(); }
function patchOp(o, p) { Object.assign(o, p); if (!o._s) L.opP[o.op_id] = { ...(L.opP[o.op_id] || {}), ...p }; save(); }
function patchAp(a, p) { Object.assign(a, p); if (!a._s) L.apP[a.approval_id] = { ...(L.apP[a.approval_id] || {}), ...p }; save(); }
function patchRc(f, p) { Object.assign(f, p); L.rcP[f.finding_id] = { ...(L.rcP[f.finding_id] || {}), ...p }; save(); }
function patchEv(e, p) { Object.assign(e, p); save(); }

/* ---------- audit (hash chain) ---------- */
let auditQ = Promise.resolve();
async function sha256(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const auditStr = a => `${a.seq}|${a.ts}|${a.actor}|${a.action}|${a.object_id}|${a.detail}|${a.prev_hash}`;
function audit(actor, action, obj, detail, ref, ts) {
  const row = { seq: D.audit.length + 1, ts: ts || nowTs(), actor, action, object_id: obj, detail: detail || '', prev_hash: '', hash: '', ref: ref || obj };
  D.audit.push(row); L.audit.push(row);
  auditQ = auditQ.then(async () => { const prev = D.audit[row.seq - 2]; row.prev_hash = prev ? prev.hash : '0'.repeat(64); row.hash = await sha256(auditStr(row)); save(); });
  return row;
}
async function verifyChain(onProg) {
  await auditQ; let prev = '0'.repeat(64), bad = null;
  for (let i = 0; i < D.audit.length; i++) {
    const a = D.audit[i]; if (a.prev_hash !== prev) { bad = a; break; }
    const h = await sha256(auditStr(a)); if (h !== a.hash) { bad = a; break; } prev = h;
    if (onProg && i % 150 === 0) onProg(i, D.audit.length);
  }
  return { n: D.audit.length, bad };
}

/* ---------- ui helpers ---------- */
function toast(html, ms = 4200) { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html; $('#toasts').appendChild(t); setTimeout(() => t.remove(), ms); }
function toCSV(rs, cols) { const q = v => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }; return [cols.join(','), ...rs.map(r => cols.map(c => q(r[c])).join(','))].join('\n'); }
function download(name, text, type = 'text/csv') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function initials(n) { return n.split(' ').map(x => x[0]).join('').slice(0, 2); }
/* ---------- provisioning engine (runs in the browser) ---------- */
const SOD = [
  ['CLM-ADJ', 'ERP-AP', 'Claims adjuster + AP invoice entry', 'One person could create a claim and then enter the invoice that pays it.'],
  ['ERP-AP', 'ERP-PAY', 'AP invoice entry + Payment release', 'One person could enter a supplier invoice and release the payment for it.'],
  ['ERP-GL', 'ERP-PAY', 'GL journal posting + Payment release', 'One person could release a payment and hide it with a journal entry.'],
  ['DWH-ADMIN', 'DWH-PII', 'Warehouse admin + PII reader', 'Admin rights could switch off the masking that protects PII.'],
  ['ERP-PAYROLL', 'ERP-PAY', 'Payroll run + Payment release', 'One person could run payroll and release the transfer.']
];
const TRANSIENT = new Set(['HTTP_429', 'HTTP_503', 'SCIM_429', 'SCIM_503', 'LDAP_32', 'HTTP_500']);
const ERRMSG = { HTTP_429: 'Rate limited by ClaimsCore API (120 req/min). Backing off.', SCIM_503: 'Target busy (503). Backing off.', HTTP_409: 'Ledgerline: user already exists with a different employee number.' };
function birthright(dept, title, etype) {
  const out = [];
  for (const r of D.rules) {
    if (r.rule_id === 'BR-05') { if (etype === 'Contractor') out.push({ rule: r, ent: r.ent_id }); continue; }
    if (r.dept !== '*' && r.dept !== dept) continue;
    if (r.title_contains !== '*' && !title.includes(r.title_contains)) continue;
    if (r.ent_id === 'VPN-STD' && etype === 'Contractor') continue;
    if (r.ent_id === 'BDG-HQ' && false) continue;
    out.push({ rule: r, ent: r.ent_id });
  }
  return out;
}
const isManual = sys => D.sys[sys]?.mode === 'manual';
function planJoiner(w) {
  const plan = [], seen = new Set();
  for (const b of birthright(w.dept, w.title, w.employment_type)) {
    const s = D.ent[b.ent].system_id;
    if (isManual(s)) { plan.push({ sys: s, action: 'ticket', ent: b.ent, rule: b.rule.rule_id }); continue; }
    if (!seen.has(s)) { plan.push({ sys: s, action: 'create', ent: '', rule: b.rule.rule_id }); seen.add(s); }
    plan.push({ sys: s, action: 'grant', ent: b.ent, rule: b.rule.rule_id });
  }
  return plan;
}
function currentEnts(wid) { const out = []; for (const a of D.accounts) if (a.worker_id === wid && a.status === 'enabled') for (const g of D.entsBy[a.account_id] || []) out.push({ acc: a, ent: g.ent_id, via: g.granted_via }); return out; }
function moverDiff(w, nd, nt) {
  const have = new Set(currentEnts(w.worker_id).map(x => x.ent)), want = new Map(birthright(nd, nt, w.employment_type).map(b => [b.ent, b.rule.rule_id]));
  const oldBr = new Set(birthright(w.dept, w.title, w.employment_type).map(b => b.ent));
  const keep = [...want.keys()].filter(e => have.has(e)), add = [...want.keys()].filter(e => !have.has(e)), remove = [...have].filter(e => !want.has(e) && oldBr.has(e)), extra = [...have].filter(e => !want.has(e) && !oldBr.has(e));
  return { keep, add, remove, extra, want };
}
function planMover(w, nd, nt) {
  const d = moverDiff(w, nd, nt), plan = [];
  for (const e of d.remove) { const s = D.ent[e].system_id; plan.push({ sys: s, action: isManual(s) ? 'ticket' : 'revoke', ent: e, rule: 'mover: no longer needed', revoke: 1 }); }
  plan.push({ sys: 'DIR', action: 'update', ent: '', rule: 'HR attributes changed' });
  const seen = new Set();
  for (const e of d.add) { const s = D.ent[e].system_id; if (isManual(s)) { plan.push({ sys: s, action: 'ticket', ent: e, rule: d.want.get(e) }); continue; } if (!D.accBy[w.worker_id + '|' + s] && !seen.has(s)) { plan.push({ sys: s, action: 'create', ent: '', rule: d.want.get(e) }); seen.add(s); } plan.push({ sys: s, action: 'grant', ent: e, rule: d.want.get(e) }); }
  return { plan, diff: d };
}
function planLeaver(w) {
  const plan = [];
  const accs = D.accounts.filter(a => a.worker_id === w.worker_id && a.status === 'enabled').sort((a, b) => (a.system_id === 'DIR' ? -1 : b.system_id === 'DIR' ? 1 : 0));
  for (const a of accs) plan.push({ sys: a.system_id, action: isManual(a.system_id) ? 'ticket' : 'disable', ent: '', rule: 'leaver: disable everywhere', acc: a.account_id });
  return plan;
}
function sodCheck(ents) { const s = new Set(ents); return SOD.filter(([a, b]) => s.has(a) && s.has(b)); }
let wseq = 0;
function newUsername(f, l) { let base = (f[0] + l).toLowerCase().replace(/[^a-z]/g, ''), u = base, i = 2; const used = new Set(D.workers.map(w => w.username)); while (used.has(u)) u = base + (i++); return u; }

/* submit an HR event: create the event, plan the operations and queue them */
function submitEvent(kind, spec, opts = {}) {
  const t = opts.ts || nowTs(); let w;
  if (kind === 'joiner') {
    const u = newUsername(spec.first_name, spec.last_name);
    w = { worker_id: 'W2' + String(1000 + L.workers.length + 1), first_name: spec.first_name, last_name: spec.last_name, email: u + '@kestrel-mutual.example', username: u, dept: spec.dept, title: spec.title, location: spec.location || 'Tel Aviv HQ', manager_id: spec.manager_id || '', employment_type: spec.employment_type || 'Employee', status: 'active', hire_date: spec.hire_date || t.slice(0, 10), term_date: '', _s: 1 };
    L.workers.push(w); D.workers.push(w);
  } else w = D.w[spec.worker_id];
  const e = { event_id: opts.id || nid('HR-S'), worker_id: w.worker_id, event_type: kind, source: opts.source || 'PeopleHub HR feed', received_at: t, effective_date: spec.effective_date || t.slice(0, 10), old_dept: '', new_dept: '', old_title: '', new_title: '', status: 'in_progress', completed_at: '', _s: 1 };
  let plan;
  if (kind === 'joiner') { e.new_dept = w.dept; e.new_title = w.title; plan = planJoiner(w); }
  else if (kind === 'mover') { e.old_dept = w.dept; e.old_title = w.title; e.new_dept = spec.dept; e.new_title = spec.title; plan = planMover(w, spec.dept, spec.title).plan; fx({ t: 'wp', id: w.worker_id, p: { dept: spec.dept, title: spec.title } }); }
  else { plan = planLeaver(w); fx({ t: 'wp', id: w.worker_id, p: { status: 'terminated', term_date: t.slice(0, 10) } }); }
  L.events.push(e); D.events.push(e);
  audit('hr-feed', 'event.received', e.event_id, `${kind} for ${w.worker_id}`, e.event_id, t);
  const ops = []; let dirOp = null; const createBy = {}; const revokes = [];
  for (const p of plan) {
    const o = { op_id: nid('OP-S'), event_id: e.event_id, worker_id: w.worker_id, system_id: p.sys, action: p.action, ent_id: p.ent || '', status: 'queued', attempts: 0, queued_at: t, started_at: '', finished_at: '', error_code: '', error_message: '', ticket_id: '', rule: p.rule || '', acc: p.acc || '', revoke: p.revoke ? 1 : 0, dep: [], _s: 1, _fail: [] };
    if (p.action === 'create' && p.sys === 'DIR') dirOp = o;
    if (p.action === 'create') createBy[p.sys] = o;
    if (p.action === 'revoke' || p.revoke) revokes.push(o);
    ops.push(o);
  }
  for (const o of ops) {
    if (dirOp && o !== dirOp && kind === 'joiner') o.dep.push(dirOp.op_id);
    if (o.action === 'grant' && createBy[o.system_id]) o.dep.push(createBy[o.system_id].op_id);
    if (kind === 'mover' && (o.action === 'grant' || o.action === 'create' || (o.action === 'ticket' && !o.revoke))) o.dep.push(...revokes.map(r => r.op_id));
    if (kind === 'leaver' && o.system_id !== 'DIR') { const d = ops.find(x => x.system_id === 'DIR'); if (d && d !== o) o.dep.push(d.op_id); }
    if (opts.failClaims !== false && o.system_id === 'CLM' && o.action !== 'ticket' && (opts.failClaims || Math.random() < .5)) o._fail = ['HTTP_429'];
    if (o.action === 'grant' && D.ent[o.ent_id]?.sensitive && !opts.autoApprove) {
      o.status = 'awaiting_approval';
      const ap = { approval_id: nid('AP-S'), event_id: e.event_id, op_id: o.op_id, worker_id: w.worker_id, ent_id: o.ent_id, approver_role: D.ent[o.ent_id].approver_role, requested_at: t, decided_at: '', decision: 'pending', decided_by: '', _s: 1 };
      L.approvals.push(ap); D.approvals.push(ap);
      audit('engine', 'approval.requested', ap.approval_id, `${o.ent_id} for ${w.worker_id} → ${ap.approver_role}`, e.event_id, t);
    }
    L.ops.push(o); D.ops.push(o);
    audit('engine', 'op.queued', o.op_id, `${o.action} ${o.ent_id} on ${o.system_id}`.replace(/\s+/g, ' '), e.event_id, t);
  }
  reindex(); save(); evRecalc(e); engineKick();
  return e;
}
function remediate(f, how) {
  const t = nowTs(); let o;
  const base = { op_id: nid('OP-S'), event_id: f.finding_id, worker_id: f.worker_id, system_id: f.system_id, ent_id: '', status: 'queued', attempts: 0, queued_at: t, started_at: '', finished_at: '', error_code: '', error_message: '', ticket_id: '', rule: 'reconciliation', acc: f.account_id, dep: [], _s: 1, _fail: [] };
  if (how === 'disable') o = { ...base, action: isManual(f.system_id) ? 'ticket' : 'disable' };
  else if (how === 'create') o = { ...base, action: 'create' };
  else if (how === 'revoke') { const g = (D.entsBy[f.account_id] || []).find(x => String(x.granted_via).startsWith('direct')); o = { ...base, action: 'revoke', ent_id: g ? g.ent_id : '' }; }
  else o = { ...base, action: 'update' };
  L.ops.push(o); D.ops.push(o); reindex();
  patchRc(f, { status: 'remediating', op_id: o.op_id });
  audit('operator', 'recon.remediate', f.finding_id, `${how} → ${o.op_id}`, f.finding_id);
  audit('engine', 'op.queued', o.op_id, `${o.action} ${o.ent_id} on ${o.system_id}`.replace(/\s+/g, ' '), f.finding_id);
  engineKick(); return o;
}
function decide(ap, decision, by = 'you (approver)') {
  patchAp(ap, { decision, decided_at: nowTs(), decided_by: by });
  const o = D.op[ap.op_id];
  if (o) { if (decision === 'approved') patchOp(o, { status: 'queued' }); else patchOp(o, { status: 'cancelled', finished_at: nowTs(), error_message: 'Approval rejected' }); }
  audit(by, 'approval.' + decision, ap.approval_id, `${ap.ent_id} for ${ap.worker_id}`, ap.event_id);
  const e = D.ev[ap.event_id]; if (e) evRecalc(e); engineKick();
}
function replayOp(o) { patchOp(o, { status: 'queued', error_code: '', error_message: '', finished_at: '', _fail: [] }); audit('you (operator)', 'op.replayed', o.op_id, 'from dead-letter queue', o.event_id); const e = D.ev[o.event_id]; if (e) evRecalc(e); engineKick(); }
function closeTicket(o) { o._end = 0; finishOp(o, true, 'you (service desk)'); }
function evRecalc(e) {
  const st = (D.opsBy[e.event_id] || []).map(o => o.status); let s = 'completed';
  if (st.includes('dead_letter')) s = 'needs_attention'; else if (st.includes('awaiting_approval')) s = 'awaiting_approval'; else if (st.some(x => ['queued', 'running', 'retrying', 'waiting_on_ticket'].includes(x))) s = 'in_progress';
  if (s !== e.status) {
    const p = { status: s }; if (s === 'completed') { const fins = (D.opsBy[e.event_id] || []).map(o => P(o.finished_at)).filter(Boolean); p.completed_at = tsOf(Math.max(P(e.received_at), ...fins)); audit('engine', 'event.completed', e.event_id, `${(D.opsBy[e.event_id] || []).length} operations`, e.event_id); }
    patchEv(e, p); if (e._s && !L.events.includes(e)) Object.assign(L.events.find(x => x.event_id === e.event_id) || {}, p);
  }
}
function effect(o) {
  const w = D.w[o.worker_id], t = nowTs();
  const ensure = () => { let a = D.accBy[o.worker_id + '|' + o.system_id]; if (!a || a.status !== 'enabled') { if (a) { fx({ t: 'accp', id: a.account_id, p: { status: 'enabled', disabled_at: '' } }); } else { a = { account_id: nid('A9'), system_id: o.system_id, worker_id: o.worker_id, username: w ? w.username : '', status: 'enabled', created_at: t, disabled_at: '', last_login: '', owner_type: 'human' }; fx({ t: 'acc', a }); } } return D.accBy[o.worker_id + '|' + o.system_id] || a; };
  if (o.action === 'create') { if (o.event_id.startsWith('RC-')) { ensure(); } else ensure(); }
  else if (o.action === 'grant' || (o.action === 'ticket' && o.ent_id && !o.revoke && !o.acc)) { const a = ensure(); if (!(D.entsBy[a.account_id] || []).some(x => x.ent_id === o.ent_id)) fx({ t: 'grant', g: { account_id: a.account_id, ent_id: o.ent_id, granted_via: o.rule && o.rule.startsWith('BR') ? o.rule : 'request', granted_at: t } }); }
  else if (o.action === 'revoke' || (o.action === 'ticket' && o.revoke)) { const a = D.accBy[o.worker_id + '|' + o.system_id] || D.acc[o.acc]; if (a) fx({ t: 'revoke', account_id: a.account_id, ent_id: o.ent_id }); }
  else if (o.action === 'disable' || (o.action === 'ticket' && o.acc)) { const a = D.acc[o.acc] || D.accBy[o.worker_id + '|' + o.system_id]; if (a) fx({ t: 'accp', id: a.account_id, p: { status: 'disabled', disabled_at: t } }); }
}
function finishOp(o, ok, actor) {
  const t = nowTs();
  if (ok) {
    patchOp(o, { status: 'succeeded', finished_at: t, attempts: Math.max(1, o.attempts), error_message: o.error_code ? o.error_message : '' }); effect(o);
    audit(actor || 'connector:' + o.system_id, 'op.succeeded', o.op_id, `attempts=${o.attempts}` + (o.ticket_id ? ` ticket=${o.ticket_id}` : ''), o.event_id);
    if (o.event_id.startsWith('RC-')) { const f = D.recon.find(x => x.finding_id === o.event_id); if (f) { patchRc(f, { status: 'resolved' }); audit('reconciler', 'recon.resolved', f.finding_id, 'fixed by ' + o.op_id, f.finding_id); } }
  }
  const e = D.ev[o.event_id]; if (e) evRecalc(e);
}
const LAT = { DIR: 1100, MAIL: 1500, VPN: 900, CLM: 2200, CRM: 1600, ERP: 2000, DWH: 1300, GIT: 1400 };
let engT = 0, engListeners = [];
function engineKick() { if (!engT) engT = setInterval(engineTick, 450); engineTick(); }
function engineTick() {
  const now = Date.now(); let changed = false; const running = {};
  const live = D.ops.filter(o => ['queued', 'running', 'retrying', 'waiting_on_ticket'].includes(o.status));
  live.forEach(o => { if (o.status === 'running') running[o.system_id] = (running[o.system_id] || 0) + 1; });
  for (const o of live) {
    if (o.status === 'waiting_on_ticket') { if (o._s && o._end && now >= o._end) { finishOp(o, true, 'servicedesk'); changed = true; } continue; }
    if (o.status === 'queued') {
      if (L.paused[o.system_id]) continue;
      if ((o.dep || []).some(id => D.op[id] && D.op[id].status !== 'succeeded')) { if ((o.dep || []).some(id => ['dead_letter', 'cancelled'].includes(D.op[id]?.status)) && !o._blocked) { o._blocked = 1; } continue; }
      if ((running[o.system_id] || 0) >= 3) continue;
      running[o.system_id] = (running[o.system_id] || 0) + 1;
      patchOp(o, { status: 'running', started_at: o.started_at || nowTs() }); o._end = now + (isManual(o.system_id) ? 700 : (LAT[o.system_id] || 1200) * (.7 + Math.random() * .6)); changed = true; continue;
    }
    if (o.status === 'retrying') { if (!o._next) o._next = now + 3000 + Math.random() * 4000; if (now >= o._next && !L.paused[o.system_id]) { patchOp(o, { status: 'running' }); o._end = now + (LAT[o.system_id] || 1200); o._next = 0; changed = true; } continue; }
    if (o.status === 'running') {
      if (!o._end) o._end = now + 2500 + Math.random() * 6000;
      if (now < o._end) continue;
      if (isManual(o.system_id)) { patchOp(o, { status: 'waiting_on_ticket', ticket_id: o.ticket_id || 'SD-' + (90000 + L.n++), attempts: 1 }); o._end = now + 7000; audit('connector:' + o.system_id, 'ticket.opened', o.op_id, `${o.ticket_id} assigned to ServiceDesk`, o.event_id); changed = true; continue; }
      const code = (o._fail || []).shift();
      if (code) {
        const att = o.attempts + 1;
        if (TRANSIENT.has(code) && att < 5) { patchOp(o, { status: 'retrying', attempts: att, error_code: code, error_message: ERRMSG[code] || code }); o._next = now + Math.min(8000, 1500 * 2 ** (att - 1)); audit('connector:' + o.system_id, 'op.retry_scheduled', o.op_id, `attempt ${att} failed ${code}; retry in ${Math.round((o._next - now) / 1000)}s`, o.event_id); }
        else { patchOp(o, { status: 'dead_letter', attempts: att, error_code: code, error_message: ERRMSG[code] || code, finished_at: nowTs() }); audit('connector:' + o.system_id, 'op.dead_lettered', o.op_id, `attempts=${att} error=${code}`, o.event_id); const e = D.ev[o.event_id]; if (e) evRecalc(e); }
        changed = true; continue;
      }
      finishOp(o, true); changed = true;
    }
  }
  if (!D.ops.some(o => ['queued', 'running', 'retrying'].includes(o.status) || (o._s && o.status === 'waiting_on_ticket'))) { clearInterval(engT); engT = 0; }
  if (changed) { reindex(); engListeners.forEach(f => { try { f(); } catch (e) { console.error(e); } }); updateNav(); }
}
/* ---------- explanatory tooltips (hover, keyboard focus, tap) ---------- */
const TIPS = {};
const ib = (key, label) => `<button type="button" class="ib" data-tip="${esc(key)}" aria-label="About: ${esc(String(label).replace(/<[^>]+>/g, ''))}"><svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 7v4.5M8 4.6v.1"/></svg></button>`;
let tipN = 0, tipCur = null, tipHideT = 0;
function tipify(root) {
  root.querySelectorAll('[data-tip]').forEach(el => {
    if (el.dataset.tipd) return; const key = el.dataset.tip; if (!TIPS[key]) { console.warn('missing tip', key); return; }
    const id = 'tipd' + (++tipN); el.dataset.tipd = id; const d = document.createElement('span'); d.id = id; d.textContent = TIPS[key]; $('#tipstore').appendChild(d);
    el.setAttribute('aria-describedby', ((el.getAttribute('aria-describedby') || '') + ' ' + id).trim());
  });
}
function tipInit() {
  const st = document.createElement('div'); st.id = 'tipstore'; st.className = 'sr'; st.setAttribute('aria-hidden', 'true'); document.body.appendChild(st);
  const g = document.createElement('div'); g.id = 'gtip'; g.setAttribute('aria-hidden', 'true'); g.hidden = true; document.body.appendChild(g);
  const show = (el) => {
    clearTimeout(tipHideT); if (tipCur && tipCur !== el) delete tipCur.dataset.open; tipCur = el; el.dataset.open = '1';
    const key = el.dataset.tip; g.innerHTML = '<b></b><span></span>'; g.firstChild.textContent = key.replace(/ \(.*\)$/, ''); g.lastChild.textContent = TIPS[key]; g.hidden = false;
    const r = el.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = innerHeight; g.style.maxWidth = Math.min(320, vw - 16) + 'px'; g.style.left = '0px'; g.style.top = '0px';
    const w = g.offsetWidth, h = g.offsetHeight; let x = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, vw - w - 8)); let y = r.bottom + 8; if (y + h > vh - 8 && r.top - h - 8 > 8) y = r.top - h - 8; y = Math.max(8, Math.min(y, vh - h - 8));
    g.style.left = x + 'px'; g.style.top = y + 'px';
  };
  const hide = () => { clearTimeout(tipHideT); if (tipCur) delete tipCur.dataset.open; tipCur = null; g.hidden = true; };
  const later = () => { clearTimeout(tipHideT); tipHideT = setTimeout(hide, 140); };
  const tgt = e => e.target.closest && e.target.closest('[data-tipd]');
  let hov = 0;
  document.addEventListener('mouseover', e => { if (g.contains(e.target)) { clearTimeout(tipHideT); return; } const t = tgt(e); if (!t) { if (tipCur) later(); return; } if (t === tipCur) { clearTimeout(tipHideT); return; } clearTimeout(hov); hov = setTimeout(() => show(t), 180); });
  document.addEventListener('mouseout', e => { clearTimeout(hov); if (e.relatedTarget && g.contains(e.relatedTarget)) return; if (tipCur) later(); });
  document.addEventListener('focusin', e => { const t = tgt(e); if (t) show(t); else if (tipCur) hide(); });
  document.addEventListener('focusout', e => { if (tipCur && e.target === tipCur) later(); });
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.ib[data-tipd]'); if (t) { e.preventDefault(); if (tipCur === t && !g.hidden) hide(); else show(t); return; } if (!g.contains(e.target) && tipCur && !tgt(e)) hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && tipCur) hide(); });
  window.addEventListener('scroll', () => { if (tipCur) hide(); }, { passive: true });
}
Object.assign(TIPS, {
  /* pages */
  'Overview': 'The state of identity provisioning at Kestrel Mutual: how fast people get access, how reliable each connector is, and what needs a human right now. Figures cover the last 30 days and update as the engine runs.',
  'Live scenario': 'A guided walkthrough that plays by itself. The left side shows what people see (HR, the manager, the new employee). The right side shows the engine working behind the scenes, step by step.',
  'HR events': 'Every joiner, mover, leaver and attribute change received from the HR system, which is the source of truth for who works here and in what role.',
  'Provisioning queue': 'Every operation the engine sends to a target system: create, update, disable, grant, revoke or a manual ticket. Failed calls retry with backoff, and the ones that keep failing land in the dead-letter queue.',
  'Approvals': 'Sensitive access is never granted automatically. The engine pauses the operation until the approver named in the policy says yes.',
  'Connectors': 'One connector per target system. Each card shows health, reliability and speed, calculated from the operations it ran.',
  'Birthright rules': 'The access people get automatically from their department and job title. HR data plus these rules decide who gets what, with no ticket.',
  'Reconciliation': 'A daily comparison between what HR says should exist and what really exists in each system. Differences are called drift.',
  'Audit trail': 'Every event, decision and operation is written to an append-only log. Each record contains the hash of the one before it, so any edit or deletion breaks the chain.',
  'Data & SQL': 'The tables behind every screen, loaded into DuckDB running in your browser. Run the preset queries or write your own.',
  'For managers': 'A plain-English explanation of what Gantry does and why it matters, with no technical background needed.',
  'HR event': 'One change from HR and everything the engine did about it: the plan, each operation, approvals and the audit records.',
  /* overview KPIs */
  'Time to provision (median)': 'For joiners: the median time from the HR event arriving until every automated account and access grant was live. Manual tickets and approval waits are excluded, and shown separately.',
  'Time to deprovision (median)': 'For leavers: the median time from the termination event until every automated account was disabled. This is the window in which a former employee could still sign in.',
  'Operations (30 days)': 'All operations the engine sent to target systems in the last 30 days, and the share that succeeded on the first attempt.',
  'Retried then succeeded': 'Operations that failed at first, usually because a system was busy or rate-limited, and succeeded on a later automatic attempt. Nobody had to step in.',
  'Dead-letter queue': 'Operations that failed every retry, or hit an error that retrying cannot fix. They wait here for a person to fix the cause and replay them.',
  'Pending approvals': 'Sensitive access requests waiting for the approver named in the policy.',
  'Orphaned accounts': 'Accounts in a target system that belong to nobody in HR, or to someone who has left. These are the accounts attackers love most.',
  'Connectors healthy': 'Connectors whose recent operations succeed and respond quickly. Degraded means slow or retrying. Paused means an operator stopped it.',
  'Operations per day': 'Each day\u2019s operations, split into first-attempt success, success after retry, and failures. Hover a bar for the numbers.',
  'Time to provision trend': 'The median joiner time to provision each day, against a 15-minute service target. Days without joiners are left blank.',
  'Connector health': 'One tile per target system. Select a tile to open its connector card.',
  'Needs attention': 'The short list of things a person should look at now, with a link to each.',
  'Recent HR events': 'The latest changes received from HR and how far the engine has got with each one.',
  'JML mix': 'How the last 30 days of HR events split between joiners, movers, leavers and attribute changes.',
  /* scenario */
  'Scenario: Joiner': 'A new fraud investigator is hired. Watch the engine create her identity, work out her access from rules, get approval for the sensitive part, and provision six systems.',
  'Scenario: Mover': 'A claims analyst moves to Finance. Watch the engine remove access he no longer needs before granting the new access, so he never holds a risky combination.',
  'Scenario: Leaver': 'A senior underwriter leaves. Watch the engine close every account, including a forgotten test account, and hand her work to her manager.',
  'What people see': 'The human side of the scenario: the HR system, the manager, the approver and the employee.',
  'Behind the scenes': 'The engine side of the scenario: the event, the rules it applied, the operations it sent and what each system answered. Times are simulated.',
  'Scenario steps': 'Each block is one step. Select any step to jump to it. The scenario plays by itself, and you can pause it at any time.',
  'Outcome': 'What the run produced: accounts and access per system, how long it took, what it replaced and where the evidence is.',
  'Accounts created': 'New accounts opened in target systems during this run.',
  'Access grants': 'Entitlements, meaning groups, roles or permissions, added during this run.',
  'Access removed': 'Entitlements taken away during this run because the person no longer needs them.',
  'Accounts disabled': 'Accounts switched off during this run. Disabled accounts are kept for the audit trail, but nobody can sign in with them.',
  'Systems touched': 'How many different target systems the engine changed in this run, including manual systems handled by ticket.',
  'Time to provision': 'Simulated elapsed time from the HR event to the last automated change, including the approval wait.',
  'Time to deprovision': 'Simulated elapsed time from the termination event until every automated account was disabled.',
  'Manual process (typical)': 'Illustrative only: an assumed typical time for the same work done by tickets passed between HR, IT and application owners.',
  'Orphaned accounts left': 'Accounts left without a valid owner after this run. The target is zero.',
  'Toxic combinations held': 'How long the person held a risky pair of permissions at the same time during the move. Removing old access first keeps this at zero.',
  'Retries handled': 'Calls that failed once, usually because a system was rate-limiting, and were retried automatically without anyone stepping in.',
  'Per-system results': 'Exactly what changed in each target system during this run, with the number of attempts and the reference for manual tickets.',
  'Before and after': 'The same change done the old way, with emails and tickets, compared with Gantry.',
  'What happened': 'The run step by step. Select a step to replay it.',
  /* events */
  'Simulate HR event': 'Send a test joiner, mover or leaver through the real engine in your browser. You can watch it in the queue and on the event page, and it is written to the audit trail.',
  'Event plan': 'The operations the engine decided on for this event, in the order it runs them. Grants wait for their account, and in a move, removals run before new grants.',
  'Event progress': 'How many of this event\u2019s operations have finished. It updates live while the engine is working.',
  /* queue */
  'Queue status': 'Filter the queue by state. Running and retrying operations update live.',
  'Operation': 'One call to one target system, with the full request, every attempt and the result.',
  'Retry policy': 'Temporary errors, such as rate limits, timeouts and 5xx responses, are retried up to 5 times with exponential backoff: 2s, 4s, 8s, 16s. Permanent errors, such as a conflict or permission problem, go straight to the dead-letter queue.',
  /* approvals */
  'Pending': 'Requests waiting for a decision. The operation stays paused until the approver decides.',
  'Decided': 'Approved and rejected requests from the last 30 days. Rejected requests cancel the operation and are logged.',
  'Approval SLA': 'Approvers have 4 working hours to decide. Requests older than that are highlighted.',
  /* connectors */
  'Success rate (7 d)': 'The share of this connector\u2019s operations in the last 7 days that succeeded, with or without retries.',
  'p95 latency': '95% of this connector\u2019s calls completed within this time. It measures how quickly the target system answers.',
  'Queue depth': 'Operations waiting for, or running on, this connector right now.',
  'Error budget': 'How much of the monthly allowance of failed operations (1%) this connector has used. A full bar means it is failing more than the target.',
  /* rules */
  'Rule matrix': 'Which entitlements each department receives by birthright. A filled square is granted automatically. An outlined square needs approval first.',
  'Rules': 'Each rule matches a department and, optionally, a word in the job title, and grants one entitlement. Rules are evaluated for every joiner and mover.',
  'Rule preview': 'Pick a department and title to see exactly what a new hire would receive and which items would need approval.',
  'Separation of duties': 'Pairs of permissions one person should never hold at the same time. The engine checks every plan against them and removes old access first in a move.',
  'Entitlement catalogue': 'Every permission the engine can grant, which system it lives in, whether it is sensitive and who approves it.',
  /* recon */
  'Drift by system': 'For each system: how many accounts the target holds, how many match HR exactly, and how many differ.',
  'Findings': 'Each difference found between HR and a target system, with the fix the engine suggests.',
  'Run reconciliation': 'Read every target system again and compare it with HR. In production this runs every night and after every bulk change.',
  'Orphan account': 'An account with no matching worker in HR. It may be an old test account, a service account with no owner, or a leftover from someone who left.',
  /* audit */
  'Chain integrity': 'Recalculates the SHA-256 hash of every record and checks that each one points to the previous record. If anyone edited or deleted a record, verification stops at that point.',
  'Audit records': 'The append-only log. Filter by event or object to follow a single change end to end.',
  /* data */
  'Schema': 'How the tables relate. HR events produce operations. Operations change accounts and entitlements. Reconciliation compares accounts with workers.',
  'Query editor': 'Write any DuckDB SQL against the tables. Press Ctrl+Enter to run it. Session tables are rebuilt from what you did in this browser before every query.',
  'Preset queries': 'Ready-made queries for the questions an identity data engineer gets asked most often.',
  'Tables': 'Every table loaded in the browser, with its row count. Select one to preview it.'
});
/* ---------- shell, router ---------- */
const NAV = [
  ['Operate', [['overview', 'Overview', 'overview'], ['scenario', 'Live scenario', 'play'], ['events', 'HR events', 'events'], ['queue', 'Provisioning queue', 'queue'], ['approvals', 'Approvals', 'approve']]],
  ['Systems', [['connectors', 'Connectors', 'plug'], ['rules', 'Birthright rules', 'rules'], ['recon', 'Reconciliation', 'recon']]],
  ['Evidence', [['audit', 'Audit trail', 'audit'], ['data', 'Data & SQL', 'db']]],
  ['Help', [['managers', 'For managers', 'book']]]
];
function navCounts() {
  return {
    queue: D.ops.filter(o => ['queued', 'running', 'retrying', 'dead_letter'].includes(o.status)).length, queueHot: D.ops.some(o => o.status === 'dead_letter'),
    approvals: D.approvals.filter(a => a.decision === 'pending').length,
    recon: D.recon.filter(f => f.status === 'open').length,
    events: D.events.filter(e => e.status !== 'completed').length
  };
}
function renderNav() {
  $('#side').innerHTML = NAV.map(([h, items]) => `<div class="nv-h">${h}</div><div class="nv">${items.map(([r, t, i]) => `<a href="#/${r}" data-r="${r}">${ic(i)}<span>${t}</span><span class="cnt" data-cnt="${r}" hidden></span></a>`).join('')}</div>`).join('') +
    `<div class="nv-foot"><p style="margin:0 0 8px">Demo data is synthetic. Your changes stay in this browser.</p><button type="button" id="resetBtn">${ic('refresh')}Reset demo data</button></div>`;
  $('#resetBtn').onclick = () => { if (confirm('Reset the demo? This clears everything you did in this browser.')) { localStorage.removeItem(LSK); location.hash = '#/overview'; location.reload(); } };
  updateNav();
}
function updateNav() {
  if (!D.ok) return; const c = navCounts();
  const set = (k, n, cls) => { const el = $(`[data-cnt="${k}"]`); if (!el) return; el.hidden = !n; el.textContent = n; el.className = 'cnt ' + (cls || ''); el.setAttribute('aria-label', n + ' open'); };
  set('queue', c.queue, c.queueHot ? 'hot' : ''); set('approvals', c.approvals, 'wa'); set('recon', c.recon, 'hot'); set('events', c.events, '');
}
function setNav(open) { document.body.classList.toggle('navopen', open); $('#scrim').hidden = !open; $('#menuBtn').setAttribute('aria-expanded', String(open)); }
function page({ crumbs, title, desc, acts = '', body, tipKey }) {
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="#/overview">Gantry</a></li>${crumbs.map((c, i) => i === crumbs.length - 1 ? `<li><span aria-current="page">${esc(c[0])}</span></li>` : `<li><a href="${c[1]}">${esc(c[0])}</a></li>`).join('')}</ol></nav>
  <div class="ph"><div><h1 id="pgH" tabindex="-1">${title}${tipKey ? ' ' + ib(tipKey, title) : ''}</h1>${desc ? `<p>${desc}</p>` : ''}</div>${acts ? `<div class="acts">${acts}</div>` : ''}</div>${body}
  <footer class="ft"><span>Gantry · Provisioning Hub. Portfolio demo by Idan Azarya.</span><span>Kestrel Mutual Insurance is fictional and all data is synthetic.</span><a href="#/managers">How it works</a></footer>`;
}
function panel(title, key, body, { sub = '', right = '', np = false, id = '' } = {}) {
  return `<section class="pn"${id ? ` id="${id}"` : ''} aria-labelledby="${slug(title)}-h"><div class="pn-h"><h2 id="${slug(title)}-h">${esc(title)}</h2>${key ? ib(key, title) : ''}${sub ? `<span class="sub">${sub}</span>` : ''}${right ? `<div class="r">${right}</div>` : ''}</div><div class="pn-b${np ? ' np' : ''}">${body}</div></section>`;
}
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function kpi(label, value, { unit = '', d = '', cls = '', key } = {}) { return `<div class="kpi ${cls}" tabindex="0" data-tip="${esc(key || label)}"><div class="k">${esc(label)}</div><div class="v">${value}${unit ? `<small>${unit}</small>` : ''}</div>${d ? `<div class="d">${d}</div>` : ''}</div>`; }
const tw = (label, table) => `<div class="tw" tabindex="0" role="region" aria-label="${esc(label)}${/table/i.test(label) ? '' : ' table'}">${table}</div>`;

/* drawer */
let drawerBack = null;
function openDrawer(html, opener) {
  const d = $('#drawer'); d.innerHTML = html; d.hidden = false; drawerBack = opener || document.activeElement;
  $$('[data-close]', d).forEach(b => b.onclick = closeDrawer); const h = $('#drH', d); if (h) { h.tabIndex = -1; h.focus(); } tipify(d);
}
function closeDrawer() { const d = $('#drawer'); if (d.hidden) return; d.hidden = true; d.innerHTML = ''; if (drawerBack && document.contains(drawerBack)) drawerBack.focus(); drawerBack = null; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#drawer').hidden) closeDrawer(); else if (document.body.classList.contains('navopen')) setNav(false); } });
const drHead = (title, sub) => `<div class="dr-h"><div><h2 id="drH">${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button type="button" class="btn sm x" data-close aria-label="Close">${ic('x')}</button></div>`;

/* router */
const VIEWS = {};
let curView = '', viewArg = '';
function route() {
  engListeners = []; closeDrawer(); if (typeof scnStop === 'function') scnStop();
  const h = location.hash.replace(/^#\/?/, '') || 'overview'; const [v, ...rest] = h.split('/'); const arg = decodeURIComponent(rest.join('/'));
  const fn = VIEWS[v] || VIEWS.overview; const changed = v !== curView || arg !== viewArg; curView = VIEWS[v] ? v : 'overview'; viewArg = arg;
  $$('#side a').forEach(a => { if (a.dataset.r === curView) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const main = $('#main');
  try { main.innerHTML = fn(arg); } catch (err) { console.error(err); main.innerHTML = page({ crumbs: [['Error']], title: 'Something went wrong', body: `<div class="note wa">${ic('warn')}<div>${esc(err.message)}</div></div>` }); }
  document.title = (main.querySelector('h1')?.textContent.trim() || 'Overview') + ' · Gantry';
  (VIEWS[curView + ':mount'] || (() => { }))(arg); tipify(main);
  setNav(false); if (changed) { window.scrollTo(0, 0); if (route.n++) $('#pgH')?.focus({ preventScroll: true }); }
}
route.n = 0;
function rerender() { const y = scrollY, f = document.activeElement?.id; const main = $('#main'); main.innerHTML = VIEWS[curView](viewArg); (VIEWS[curView + ':mount'] || (() => { }))(viewArg); tipify(main); window.scrollTo(0, y); if (f && document.getElementById(f)) document.getElementById(f).focus({ preventScroll: true }); }
function live(fn) { engListeners.push(fn); }
function tickClock() { const el = $('#clock'); if (el && D.ok) el.textContent = 'Demo time ' + fT(nowMs()) + ' 2026'; }
async function boot() {
  lsLoad(); renderNav(); tipInit();
  $('#menuBtn').onclick = () => setNav(!document.body.classList.contains('navopen')); $('#scrim').onclick = () => setNav(false);
  $('#main').innerHTML = `<div class="pn" style="margin-top:20px"><div class="pn-b" aria-busy="true">Loading the provisioning dataset…</div></div>`;
  try { await loadData(); } catch (e) { $('#main').innerHTML = `<div class="note wa" role="alert">${ic('warn')}<div><b>Couldn't load the dataset.</b> ${esc(e.message)} <button class="btn sm" onclick="location.reload()">Retry</button></div></div>`; return; }
  updateNav(); tickClock(); setInterval(tickClock, 15000);
  window.addEventListener('hashchange', route); route(); engineKick();
}
document.addEventListener('DOMContentLoaded', boot);
/* ---------- metrics ---------- */
const DAY = 86400e3;
function evTTP(e) {
  const ops = (D.opsBy[e.event_id] || []).filter(o => o.status === 'succeeded' && o.action !== 'ticket' && !(o.action === 'grant' && D.ent[o.ent_id]?.sensitive));
  if (!ops.length || e.status === 'in_progress' && e.event_type !== 'leaver') return null;
  return (Math.max(...ops.map(o => P(o.finished_at))) - P(e.received_at)) / 1000;
}
function M() {
  const now = nowMs(), from = D.NOW - 30 * DAY;
  const ev30 = D.events.filter(e => P(e.received_at) >= from);
  const ops30 = D.ops.filter(o => P(o.queued_at) >= from && !['awaiting_approval'].includes(o.status));
  const fin = ops30.filter(o => o.status === 'succeeded');
  const first = fin.filter(o => o.attempts <= 1).length, retried = fin.filter(o => o.attempts > 1 && o.action !== 'ticket').length;
  const ttpJ = ev30.filter(e => e.event_type === 'joiner' && e.status !== 'in_progress').map(evTTP).filter(x => x != null);
  const ttpL = ev30.filter(e => e.event_type === 'leaver').map(evTTP).filter(x => x != null);
  const dlq = D.ops.filter(o => o.status === 'dead_letter');
  const orph = D.recon.filter(f => ['orphan_account', 'leaver_enabled'].includes(f.kind) && f.status !== 'resolved' && f.status !== 'accepted');
  return { ev30, ops30, fin, first, retried, ttpJ, ttpL, dlq, orph, done: ops30.filter(o => ['succeeded', 'dead_letter', 'cancelled'].includes(o.status)).length };
}
function connStats(sid) {
  const from = D.NOW - 7 * DAY, ops = D.ops.filter(o => o.system_id === sid && P(o.queued_at) >= from);
  const done = ops.filter(o => ['succeeded', 'dead_letter'].includes(o.status)), ok = done.filter(o => o.status === 'succeeded');
  const lat = ops.filter(o => o.status === 'succeeded' && o.attempts <= 1 && o.started_at && o.finished_at && o.action !== 'ticket').map(o => (P(o.finished_at) - P(o.started_at)) / 1000);
  const depth = D.ops.filter(o => o.system_id === sid && ['queued', 'running', 'retrying', 'waiting_on_ticket'].includes(o.status)).length;
  const retrying = D.ops.filter(o => o.system_id === sid && o.status === 'retrying').length;
  const dl = D.ops.filter(o => o.system_id === sid && o.status === 'dead_letter').length;
  const from30 = D.NOW - 30 * DAY, d30 = D.ops.filter(o => o.system_id === sid && P(o.queued_at) >= from30 && ['succeeded', 'dead_letter'].includes(o.status)); const fails30 = d30.filter(o => o.status === 'dead_letter' || o.attempts > 1).length;
  const sr = done.length ? ok.length / done.length : 1; const s = D.sys[sid];
  let state = s.mode === 'manual' ? 'manual' : L.paused[sid] ? 'paused' : (sr < .97 || retrying) ? 'degraded' : 'healthy';
  const last = D.ops.filter(o => o.system_id === sid && o.finished_at).map(o => P(o.finished_at)); 
  return { ops, done, ok, sr, p95: quant(lat, .95), p50: median(lat), depth, retrying, dl, state, budget: d30.length ? Math.min(1, (d30.filter(o => o.status === 'dead_letter').length / d30.length) / 0.01) : 0, fails30, n30: d30.length, last: last.length ? Math.max(...last) : null };
}
const STATE = { healthy: ['ok', 'Healthy'], degraded: ['wa', 'Degraded'], paused: ['mu', 'Paused'], manual: ['in', 'Manual (ticket)'], down: ['er', 'Down'] };

/* ---------- charts ---------- */
function barsChart(days) {
  const W = 720, H = 210, pl = 34, pb = 24, pt = 10, n = days.length, bw = (W - pl - 8) / n; const max = Math.max(10, ...days.map(d => d.a + d.b + d.c)); const ymax = Math.ceil(max / 10) * 10;
  const y = v => H - pb - (v / ymax) * (H - pb - pt);
  let g = ''; for (let i = 0; i <= 4; i++) { const v = ymax * i / 4; g += `<line x1="${pl}" x2="${W - 4}" y1="${y(v)}" y2="${y(v)}" stroke="#E8E3D9"/><text x="${pl - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`; }
  days.forEach((d, i) => {
    const x = pl + i * bw + 2, w = Math.max(2, bw - 4); let yy = H - pb;
    const seg = (v, c) => { if (!v) return ''; const h = (v / ymax) * (H - pb - pt); yy -= h; return `<rect x="${x}" y="${yy}" width="${w}" height="${h}" fill="${c}"/>`; };
    g += `<g><title>${fD(d.t)}: ${d.a} first-attempt, ${d.b} after retry, ${d.c} failed</title>${seg(d.a, '#2A6E46')}${seg(d.b, '#E3A13B')}${seg(d.c, '#AF2318')}</g>`;
    if (i % 5 === 0) g += `<text x="${x + w / 2}" y="${H - 6}" text-anchor="middle">${fD(d.t)}</text>`;
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Operations per day for the last 30 days, split by outcome">${g}</svg><div class="legend"><span><i style="background:#2A6E46"></i>Succeeded first attempt</span><span><i style="background:#E3A13B"></i>Succeeded after retry</span><span><i style="background:#AF2318"></i>Failed (dead letter)</span></div>`;
}
function lineChart(pts, target) {
  const W = 720, H = 190, pl = 40, pb = 24, pt = 10, n = pts.length; const ymax = Math.max(target * 1.6, ...pts.filter(p => p.v != null).map(p => p.v)) * 1.05;
  const x = i => pl + i * (W - pl - 10) / (n - 1), y = v => H - pb - (v / ymax) * (H - pb - pt);
  let g = ''; for (let i = 0; i <= 3; i++) { const v = ymax * i / 3; g += `<line x1="${pl}" x2="${W - 4}" y1="${y(v)}" y2="${y(v)}" stroke="#E8E3D9"/><text x="${pl - 6}" y="${y(v) + 4}" text-anchor="end">${Math.round(v / 60)}m</text>`; }
  g += `<line x1="${pl}" x2="${W - 4}" y1="${y(target)}" y2="${y(target)}" stroke="#AF2318" stroke-dasharray="5 4"/><text x="${W - 6}" y="${y(target) - 5}" text-anchor="end" style="fill:#AF2318">Target ${target / 60} min</text>`;
  let path = '', pen = false; pts.forEach((p, i) => { if (p.v == null) { pen = false; return; } path += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.v).toFixed(1); pen = true; });
  g += `<path d="${path}" fill="none" stroke="#B8470F" stroke-width="2.2"/>`;
  pts.forEach((p, i) => { if (p.v != null) g += `<circle cx="${x(i)}" cy="${y(p.v)}" r="3.2" fill="${p.v > target ? '#AF2318' : '#fff'}" stroke="${p.v > target ? '#AF2318' : '#B8470F'}" stroke-width="1.8"><title>${fD(p.t)}: median ${dur(p.v)} (${p.n} joiner${p.n > 1 ? 's' : ''})</title></circle>`; if (i % 5 === 0) g += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${fD(p.t)}</text>`; });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Median joiner time to provision per day against a 15 minute target">${g}</svg>`;
}
function donut(parts) {
  const tot = sum(parts.map(p => p[1])) || 1; let a = -Math.PI / 2, g = '';
  parts.forEach(([l, v, c]) => { const a2 = a + 2 * Math.PI * v / tot, la = a2 - a > Math.PI ? 1 : 0, r = 52, R = 70; const p = (rr, an) => `${60 + 20 + rr * Math.cos(an)} ${80 + rr * Math.sin(an)}`; g += `<path d="M${p(R, a)} A${R} ${R} 0 ${la} 1 ${p(R, a2)} L${p(r, a2)} A${r} ${r} 0 ${la} 0 ${p(r, a)}Z" fill="${c}"><title>${l}: ${v}</title></path>`; a = a2; });
  return `<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><svg viewBox="0 0 160 160" width="150" height="150" role="img" aria-label="${parts.map(p => p[0] + ' ' + p[1]).join(', ')}">${g}<text x="80" y="78" text-anchor="middle" style="font:700 22px Archivo;fill:#1C1A17">${tot}</text><text x="80" y="96" text-anchor="middle" style="font:11px Archivo;fill:#5A554C">events</text></svg><ul style="list-style:none;margin:0;padding:0;font-size:13px;display:flex;flex-direction:column;gap:6px">${parts.map(([l, v, c]) => `<li><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${c};margin-right:7px"></i>${l} <b>${v}</b></li>`).join('')}</ul></div>`;
}

/* ---------- overview ---------- */
VIEWS.overview = () => {
  const m = M(); const health = D.systems.map(s => [s, connStats(s.system_id)]);
  const healthy = health.filter(([, c]) => c.state === 'healthy' || c.state === 'manual').length;
  const days = []; for (let i = 29; i >= 0; i--) { const t0 = D.NOW - (i + 1) * DAY + 12 * 3600e3 - 12 * 3600e3; const t = Date.UTC(new Date(D.NOW).getUTCFullYear(), new Date(D.NOW).getUTCMonth(), new Date(D.NOW).getUTCDate()) - i * DAY; const os = m.ops30.filter(o => { const q = P(o.queued_at); return q >= t && q < t + DAY; }); days.push({ t, a: os.filter(o => o.status === 'succeeded' && o.attempts <= 1).length, b: os.filter(o => o.status === 'succeeded' && o.attempts > 1).length, c: os.filter(o => o.status === 'dead_letter').length }); }
  const pts = days.map(d => { const js = m.ev30.filter(e => e.event_type === 'joiner' && P(e.received_at) >= d.t && P(e.received_at) < d.t + DAY).map(evTTP).filter(x => x != null); return { t: d.t, v: js.length ? median(js) : null, n: js.length }; });
  const pend = D.approvals.filter(a => a.decision === 'pending'), tick = D.ops.filter(o => o.status === 'waiting_on_ticket');
  const att = [
    [m.dlq.length, 'er', 'Operations in the dead-letter queue', 'Fix the cause, then replay them from the queue.', '#/queue/dead_letter'],
    [pend.length, 'wa', 'Sensitive access waiting for approval', `Oldest waiting ${pend.length ? dur((nowMs() - Math.min(...pend.map(a => P(a.requested_at)))) / 1000) : '–'}.`, '#/approvals'],
    [m.orph.length, 'er', 'Orphaned or leaver accounts still enabled', 'Found by last night\u2019s reconciliation.', '#/recon'],
    [D.recon.filter(f => f.status === 'open' && !['orphan_account', 'leaver_enabled'].includes(f.kind)).length, 'wa', 'Other drift between HR and target systems', 'Missing accounts, unexpected access, attribute mismatches.', '#/recon'],
    [tick.length, 'in', 'Manual tickets open with ServiceDesk', 'For systems with no API: mainframe and building access.', '#/queue/waiting_on_ticket']
  ];
  const recent = [...D.events].sort((a, b) => P(b.received_at) - P(a.received_at)).slice(0, 7);
  const mix = ['joiner', 'mover', 'leaver', 'attribute_change'].map((k, i) => [ETYPE[k], m.ev30.filter(e => e.event_type === k).length, ['#2A6E46', '#2D5986', '#AF2318', '#A69E90'][i]]);
  return page({
    crumbs: [['Overview']], title: 'Provisioning overview', tipKey: 'Overview', desc: 'HR events in, accounts and access out, across 10 systems. Last 30 days.',
    acts: `<a class="btn" href="#/events/new">${ic('plus')}Simulate HR event</a><a class="btn pri" href="#/scenario">${ic('play')}Play live scenario</a>`,
    body: `<div class="hero"><div><h2>New hire to fully working access in minutes, and leavers locked out everywhere.</h2><p>Gantry reads every change from HR, works out who should have what, and makes it so in every system, with approvals, retries and evidence built in.</p></div><div class="acts"><a class="btn pri" href="#/scenario/joiner">${ic('play')}Watch a joiner</a><a class="btn" href="#/scenario/mover">Mover</a><a class="btn" href="#/scenario/leaver">Leaver</a></div></div>
    <div class="kpis k4">
      ${kpi('Time to provision (median)', dur(median(m.ttpJ)), { cls: 'ok', d: `${m.ttpJ.length} joiners · target 15 min` })}
      ${kpi('Time to deprovision (median)', dur(median(m.ttpL)), { cls: 'ok', d: `${m.ttpL.length} leavers · target 15 min` })}
      ${kpi('Operations (30 days)', fmt(m.ops30.length), { cls: 'in', d: `<b>${pct(m.first, m.done)}</b> first-attempt success` })}
      ${kpi('Retried then succeeded', fmt(m.retried), { cls: 'wa', d: 'No human involved' })}
      ${kpi('Dead-letter queue', m.dlq.length, { cls: m.dlq.length ? 'er' : 'ok', d: m.dlq.length ? 'Needs a person' : 'Empty' })}
      ${kpi('Pending approvals', pend.length, { cls: pend.length ? 'wa' : 'ok', d: 'Sensitive access only' })}
      ${kpi('Orphaned accounts', m.orph.length, { cls: m.orph.length ? 'er' : 'ok', d: 'Open reconciliation findings' })}
      ${kpi('Connectors healthy', `${healthy}<small>/ ${D.systems.length}</small>`, { cls: healthy === D.systems.length ? 'ok' : 'wa', d: health.filter(([, c]) => c.state === 'degraded').map(([s]) => s.name).join(', ') + (health.some(([, c]) => c.state === 'degraded') ? ' degraded' : 'All responding') })}
    </div>
    <div class="grid g32" style="margin-bottom:16px">${panel('Operations per day', 'Operations per day', barsChart(days))}${panel('Needs attention', 'Needs attention', `<ul class="att">${att.map(([n, c, t, s, h]) => `<li><a href="${h}"><span class="n ${n ? c : ''}">${n}</span><span><b>${t}</b><span>${s}</span></span></a></li>`).join('')}</ul>`, { np: true })}</div>
    <div style="margin-bottom:16px">${panel('Connector health', 'Connector health', `<div class="hstrip">${health.map(([s, c]) => `<a class="hs ${c.state}" href="#/connectors/${s.system_id}" aria-label="${esc(s.name)}: ${STATE[c.state][1]}"><i class="dot"></i>${esc(s.name)}<span>${s.mode === 'manual' ? 'ticket' : pct(c.ok.length, c.done.length, 1)}</span></a>`).join('')}</div>`, { right: `<a href="#/connectors">All connectors</a>` })}</div>
    <div class="grid g32" style="margin-bottom:16px">${panel('Time to provision trend', 'Time to provision trend', lineChart(pts, 900))}${panel('JML mix', 'JML mix', donut(mix))}</div>
    ${panel('Recent HR events', 'Recent HR events', tw('Recent HR events', evTable(recent)), { np: true, right: `<a href="#/events">All events</a>` })}`
  });
};
VIEWS['overview:mount'] = () => live(() => { if (!document.querySelector('#drawer:not([hidden])')) rerender(); });
function evTable(list) {
  return `<table class="t"><thead><tr><th>Event</th><th>Type</th><th>Person</th><th>Change</th><th>Received</th><th>Status</th><th class="num">Ops</th></tr></thead><tbody>${list.map(e => { const ops = D.opsBy[e.event_id] || []; const w = D.w[e.worker_id] || {}; return `<tr><td class="mono"><a href="#/event/${e.event_id}">${e.event_id}</a></td><td><span class="tag ${ETAG[e.event_type]}">${ETYPE[e.event_type]}</span></td><td class="person"><b>${esc(wName(e.worker_id))}</b><span>${esc(w.title || '')}</span></td><td>${e.event_type === 'mover' ? `${esc(e.old_dept)} → <b>${esc(e.new_dept)}</b>` : e.event_type === 'joiner' ? `Starts ${esc(e.effective_date)} · ${esc(e.new_dept)}` : e.event_type === 'leaver' ? `Last day ${esc(e.effective_date)}` : 'Title / manager update'}</td><td class="nowrap">${fT(P(e.received_at))}</td><td>${evStatusBadge(e.status)}</td><td class="num">${ops.filter(o => o.status === 'succeeded').length}/${ops.length}</td></tr>`; }).join('')}</tbody></table>`;
}
/* ---------- guided scenario (split screen) ---------- */
function fh(s) { let out = ''; let h = 2166136261; for (let k = 0; k < 8; k++) { for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i) ^ k, 16777619) >>> 0; out += h.toString(16).padStart(8, '0'); } return out; }
const SCN = { kind: 'joiner', i: 0, timer: 0, playing: false, t0: 0, left: 0, def: null };
const SCN_META = {
  joiner: { t: 'Joiner', who: 'Maya Levin', sub: 'New fraud investigator, starts Sunday', col: '#2A6E46', tip: 'Scenario: Joiner' },
  mover: { t: 'Mover', who: 'Daniel Ortiz', sub: 'Claims Analyst moving to Finance', col: '#2D5986', tip: 'Scenario: Mover' },
  leaver: { t: 'Leaver', who: 'Ruth Navon', sub: 'Senior Underwriter, last day today', col: '#AF2318', tip: 'Scenario: Leaver' }
};
const SL = (cls, txt, d) => `<span class="ln${cls ? ' ' + cls : ''}" style="animation-delay:${d}s">${txt}</span>`;
function stageBox(title, ms, lines, d0 = 0, step = .18) { return `<div class="stage fadein" style="animation-delay:${d0}s"><div class="stage-h">${title}<span class="ms">${ms}</span></div><div class="stage-b">${lines.map((l, i) => SL('', l, d0 + .15 + i * step)).join('')}</div></div>`; }
const J = (k, v, c = 's') => `  <span class="k">"${k}"</span>: <span class="${c}">${typeof v === 'string' ? '"' + esc(v) + '"' : v}</span>`;
function chkItem(label, d, pend, done, off) { return `<li class="anim${off ? ' offa' : ''}" style="animation-delay:${d}s"><span class="bx" style="animation-delay:${d}s"><svg viewBox="0 0 12 12"><path d="${off ? 'M3 3l6 6M9 3l-6 6' : 'M2.5 6.2 5 8.5 9.5 3.5'}"/></svg></span>${label}<span class="st"><span class="s1" style="animation-delay:0s;animation-duration:${d}s">${pend}</span><span class="s2" style="animation-delay:${d}s"> ${done}</span></span></li>`; }
function laneHTML(l) {
  const lab = `<span class="nm">${esc(sysName(l.sys))}</span>`;
  let bar = '', res = '';
  if (l.kind === 'retry') {
    bar = `<i class="er r35" style="animation-duration:.6s;animation-delay:${l.d}s"></i><em class="tmp" style="animation-delay:${l.d + .5}s;animation-duration:${l.wait}s">HTTP 429 · rate limited · retry in 2s</em><i class="ok" style="animation-duration:${l.dur}s;animation-delay:${l.d + .6 + l.wait}s"></i><em style="animation-delay:${l.end}s">${esc(l.label)} · attempt 2</em>`;
    res = `<span class="ok" style="animation-delay:${l.end}s">✓ 2 attempts</span>`;
  } else if (l.kind === 'ticket') {
    bar = `<i class="tk" style="animation-duration:${l.dur}s;animation-delay:${l.d}s"></i><em style="animation-delay:${l.d + .3}s">${esc(l.label)}</em>`;
    res = `<span class="tk" style="animation-delay:${l.end}s">${esc(l.res)}</span>`;
  } else {
    bar = `<i class="${l.kind === 'off' ? 'er' : 'ok'}" style="animation-duration:${l.dur}s;animation-delay:${l.d}s"></i><em style="animation-delay:${l.d + .2}s">${esc(l.label)}</em>`;
    res = `<span class="${l.kind === 'off' ? 'er' : 'ok'}" style="animation-delay:${l.end}s">${esc(l.res)}</span>`;
  }
  return `<div class="lane">${lab}<div class="bar">${bar}</div><div class="res ${l.kind === 'ticket' ? 'tk' : l.kind === 'off' ? 'er' : 'ok'}">${res}</div></div>`;
}
function groupBySys(plan) { const m = new Map(); plan.forEach(p => { if (!m.has(p.sys)) m.set(p.sys, []); m.get(p.sys).push(p); }); return m; }

/* ---------- scenario definitions ---------- */
function scnJoiner() {
  const mgr = D.workers.find(w => w.dept === 'Claims' && /Lead/.test(w.title) && w.status === 'active') || D.workers[0];
  L.scnU = L.scnU || newUsername('Maya', 'Levin'); const uname = L.scnU; save();
  const w = { first_name: 'Maya', last_name: 'Levin', dept: 'Claims', title: 'Fraud Investigator', location: 'Tel Aviv HQ', employment_type: 'Employee', manager_id: mgr.worker_id, username: uname };
  const br = birthright(w.dept, w.title, w.employment_type), plan = planJoiner(w), by = groupBySys(plan);
  const taken = uname !== 'mlevin';
  const sens = br.filter(b => D.ent[b.ent].sensitive);
  const auto = [...by.keys()].filter(s => !isManual(s));
  // lanes
  const lanes = []; let d = .3;
  lanes.push({ sys: 'DIR', kind: 'ok', d, dur: 1, end: d + 1, label: 'create · All Staff', res: '✓ created' });
  auto.filter(s => s !== 'DIR').forEach((s, i) => { const ops = by.get(s); const g = ops.filter(o => o.action === 'grant' && !D.ent[o.ent].sensitive).length; const st = 1.6 + i * .25; if (s === 'CLM') lanes.push({ sys: s, kind: 'retry', d: st, wait: 1.8, dur: .9, end: st + .6 + 1.8 + .9, label: `create · ${g} grant${g > 1 ? 's' : ''}` }); else lanes.push({ sys: s, kind: 'ok', d: st, dur: .8 + i * .15, end: st + .8 + i * .15, label: `create · ${g} grant${g > 1 ? 's' : ''}`, res: '✓ created' }); });
  const tk = plan.filter(p => p.action === 'ticket'); tk.forEach((p, i) => lanes.push({ sys: p.sys, kind: 'ticket', d: 1.8 + i * .3, dur: 2.2, end: 4.2 + i * .3, label: 'ticket · ' + entName(p.ent), res: 'SD-90' + (412 + i) + ' open' }));
  const fr = sens[0]; const frLane = { sys: 'CLM', kind: 'ok', d: 5.2, dur: .8, end: 6, label: 'grant · ' + entName(fr.ent) + ' (approved)', res: '✓ granted' };
  lanes.push(frLane);
  const endOf = s => Math.max(...lanes.filter(l => l.sys === s).map(l => l.end));
  const creates = plan.filter(p => p.action === 'create').length, grants = plan.filter(p => p.action === 'grant' || (p.action === 'ticket' && p.ent)).length;
  const sim = { ev: 0, id: 1.1, br: 1.6, plan: 1.9, apReq: 2.1, apOk: 130, done: 140 };
  const head = 'Ronit Barak';
  const steps = [
    { k: 'HR event', dur: 7000, t: 0, cap: 'HR enters a new hire in PeopleHub.', sub: 'That is the only thing anyone types. Everything after this is automatic.',
      left: () => `<div class="hrcard fadein"><div class="hh">PeopleHub · New hire<span>Record saved 08:14</span></div><dl>${[['Name', 'Maya Levin'], ['Employee no.', 'E-482190'], ['Department', 'Claims'], ['Job title', 'Fraud Investigator'], ['Manager', wName(mgr.worker_id)], ['Location', 'Tel Aviv HQ'], ['Start date', 'Sun 13 Dec 2026'], ['Type', 'Employee']].map(([k, v], i) => `<dt>${k}</dt><dd class="a-ap" style="animation-delay:${.2 + i * .28}s">${esc(v)}</dd>`).join('')}</dl></div>`,
      right: () => stageBox('POST /hr/events · webhook received', 'T+0.0s', ['{', J('event_type', 'joiner'), J('employee_no', 'E-482190'), J('given_name', 'Maya') + ',  ' + `<span class="k">"family_name"</span>: <span class="s">"Levin"</span>`, J('department', 'Claims'), J('job_title', 'Fraud Investigator'), J('manager_no', mgr.worker_id), J('effective_date', '2026-12-13'), '}', '<span class="m">X-Signature: sha256=demo-signature-not-real</span>'], .1, .16) +
        stageBox('Validate', 'T+0.4s', ['<span class="g">✓</span> schema hr-event v3', '<span class="g">✓</span> signature matches shared secret', '<span class="g">✓</span> effective date in the future (2 days)', '<span class="g">✓</span> not a duplicate delivery (idempotency key E-482190:joiner)'], 2.2, .3) },
    { k: 'Identity', dur: 7000, t: 1.1, cap: 'Gantry checks Maya is really new, then creates her identity.', sub: 'One identity per person, so a rehire or a duplicate HR record never ends up with two sets of access.',
      left: () => `<div class="hrcard fadein" style="animation-delay:1.8s"><div class="hh">Kestrel identity<span>created</span></div><dl><dt>Name</dt><dd>Maya Levin</dd><dt>Username</dt><dd class="new mono">${esc(uname)}</dd><dt>Email</dt><dd class="mono">${esc(uname)}@kestrel-mutual.example</dd><dt>Manager</dt><dd>${esc(wName(mgr.worker_id))}</dd><dt>Status</dt><dd>Pre-hire, active from Sun 13 Dec</dd></dl></div><div class="callout ok fadein" style="animation-delay:2.6s">No earlier record found. Maya has never worked at Kestrel, so she starts with a clean identity.</div>`,
      right: () => stageBox('Match against existing identities', 'T+0.7s', ['employee_no = E-482190        <span class="g">0 matches</span>', 'email = maya.levin@…           <span class="g">0 matches</span>', 'name + birth date (fuzzy)      <span class="y">1 candidate, score 0.41 &lt; 0.90</span>', '<span class="m">→ below threshold: treat as a new person</span>'], .1, .35) +
        stageBox('Generate username', 'T+1.1s', [`try <span class="s">"mlevin"</span>  ${taken ? '<span class="r">taken by another worker</span>' : '<span class="g">free</span>'}`, ...(taken ? [`try <span class="s">"${esc(uname)}"</span> <span class="g">free</span>`] : []), `<span class="g">✓</span> identity created · username <span class="s">${esc(uname)}</span>`], 1.7, .4) },
    { k: 'Rules', dur: 8000, t: 1.6, cap: `Rules work out Maya's access from her department and title.`, sub: `${br.length} items, worked out from rules. Only ${sens.length === 1 ? 'one is' : sens.length + ' are'} sensitive and ${sens.length === 1 ? 'needs' : 'need'} a person to approve.`,
      left: () => `<div class="mini fadein">What Maya gets on day one</div><ul class="diffl">${br.map((b, i) => `<li class="add fadein" style="animation-delay:${.3 + i * .22}s"><span class="op">+</span>${esc(entName(b.ent))}${D.ent[b.ent].sensitive ? ' <span class="sens">needs approval</span>' : ''}<span class="s">${esc(sysName(D.ent[b.ent].system_id))}</span></li>`).join('')}</ul>`,
      right: () => stageBox('Evaluate birthright rules', `T+1.6s · ${D.rules.length} rules`, [...br.map(b => `<span class="n">${b.rule.rule_id}</span> ${esc(b.rule.dept === '*' ? 'everyone' : b.rule.dept)}${b.rule.title_contains !== '*' ? ' + title ~ "' + esc(b.rule.title_contains) + '"' : ''} <span class="m">→</span> <span class="s">${b.ent}</span>${D.ent[b.ent].sensitive ? ` <span class="y">sensitive · approver: ${esc(D.ent[b.ent].approver_role)}</span>` : ''}`), `<span class="m">${D.rules.length - br.length} rules did not match and were skipped</span>`], .1, .22) },
    { k: 'Plan', dur: 7000, t: 1.9, cap: 'The engine turns that into a plan: one operation per change, in a safe order.', sub: 'Accounts first, access second. The directory goes first because the other systems use it to sign in.',
      left: () => `<div class="kpis" style="grid-template-columns:1fr 1fr;margin:0">${[['Accounts to create', creates], ['Access grants', grants], ['Need approval', sens.length], ['Manual tickets', tk.length]].map(([k, v], i) => `<div class="kpi fadein" style="animation-delay:${.3 + i * .25}s;cursor:default"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('')}</div><div class="callout fadein" style="animation-delay:1.5s">Nobody filled in a form or opened a ticket. Building access has no API, so the engine opens a ServiceDesk ticket and tracks it.</div>`,
      right: () => `<div class="stage fadein"><div class="stage-h">Provisioning plan · ${plan.length} operations<span class="ms">T+1.9s</span></div><div class="stage-b">${plan.map((p, i) => SL('', `<span class="m">${p2(i + 1)}</span> ${p.sys.padEnd(4, ' ')} ${p.action.padEnd(6, ' ')} <span class="s">${esc(p.ent || (p.action === 'create' ? 'account ' + uname : ''))}</span>${p.action === 'create' && p.sys !== 'DIR' ? ' <span class="m">after DIR</span>' : ''}${p.action === 'grant' && D.ent[p.ent].sensitive ? ' <span class="y">hold for approval</span>' : ''}`, .2 + i * .14)).join('')}</div></div>` },
    { k: 'Approval', dur: 7500, t: 2.1, cap: `${entName(fr.ent)} is sensitive, so ${head} has to approve it.`, sub: 'She gets one request on her phone with the reason and the rule. Everything else carries on while she decides.',
      left: () => `<div class="phone fadein"><div class="ntf">Gantry · Approval needed</div><b>${esc(entName(fr.ent))} for Maya Levin</b><p>New Fraud Investigator in Claims, starting Sun 13 Dec. Granted by rule ${fr.rule.rule_id}. You are the approver as ${esc(fr.rule && D.ent[fr.ent].approver_role)}.</p><div class="row"><span>Reject</span><span class="yes" style="animation:press .4s 2.4s both">Approve</span></div></div><div class="callout ok fadein" style="animation-delay:2.9s">${head} approved after 2 min 8 s.</div>`,
      right: () => stageBox('Approval request AP-S · ' + fr.ent, 'T+2.1s', ['{', J('approver_role', D.ent[fr.ent].approver_role), J('approver', head), J('reason', 'birthright rule ' + fr.rule.rule_id), J('sla', '4 working hours'), '}', '<span class="m">… other operations continue in parallel</span>'], .1, .2) + stageBox('Decision', 'T+2m 10s', [`<span class="g">✓ approved</span> by ${head} · 2m 08s after the request`, '<span class="m">operation released to the ClaimsCore connector</span>'], 2.6, .3) },
    { k: 'Provision', dur: 9000, t: 14, cap: 'Connectors create the accounts in every system at the same time.', sub: 'ClaimsCore rate-limits the first call. The engine backs off and retries on its own, and nobody gets paged.',
      left: () => `<div class="mini">Maya's day-one checklist</div><ul class="chk">${[['Sign in to the corporate directory', endOf('DIR')], ['Email and calendar', endOf('MAIL')], ['Remote access (VPN)', endOf('VPN')], ['ClaimsCore, including fraud cases', endOf('CLM')]].map(([l, d]) => chkItem(l, d, 'waiting', 'ready')).join('')}${tk.map((p, i) => `<li class="wait"><span class="bx"></span>${esc(entName(p.ent))}<span class="st">ticket SD-90${412 + i}, badge at reception</span></li>`).join('')}</ul>`,
      right: () => `<div class="stage-h" style="color:#fff;padding:0 0 4px">Connectors <span class="ms" style="margin-left:auto;color:var(--inkmu);font-family:var(--mono);font-size:11.5px">T+4s → T+2m 14s</span></div><div class="lanes">${lanes.map(laneHTML).join('')}</div>` +
        `<div class="stage"><div class="stage-h">Engine log<span class="ms">worker pool · 3 per connector</span></div><div class="stage-b">${[[.4, '<span class="n">08:14:04</span> DIR  POST uid=' + esc(uname) + ' <span class="g">201</span>'], [1.7, '<span class="n">08:14:06</span> fan-out: ' + (auto.length - 1) + ' connectors unblocked by DIR'], [2.7, '<span class="n">08:14:07</span> CLM  POST /api/v2/users <span class="r">429 Too Many Requests</span>'], [3, '<span class="n">08:14:07</span> CLM  <span class="y">retry 1/4 in 2s</span> · Retry-After honoured'], [4.6, '<span class="n">08:14:09</span> CLM  POST /api/v2/users <span class="g">201</span> · attempt 2'], [4.9, '<span class="n">08:14:10</span> BDG  ServiceDesk ticket SD-90412 opened'], [5.9, '<span class="n">08:16:24</span> CLM  PUT roles/' + fr.ent + ' <span class="g">200</span> · after approval']].map(([d, t]) => SL('', t, d)).join('')}</div></div>` },
    { k: 'Verify', dur: 7500, t: 140, cap: 'Gantry reads every system back to confirm, and writes the audit record.', sub: 'It does not trust the success reply alone. Each record is chained to the previous one, so it cannot be changed quietly.',
      left: () => `<div class="hrcard fadein"><div class="hh">Sunday 13 Dec · 08:02<span>first sign-in</span></div><dl><dt>User</dt><dd class="mono">${esc(uname)}</dd><dt>Result</dt><dd><span class="bdg ok">Signed in</span></dd><dt>Apps</dt><dd>Mail, ClaimsCore (fraud cases), VPN</dd></dl></div><div class="callout ok fadein" style="animation-delay:1.2s">${esc(wName(mgr.worker_id))} gets a "ready for day one" summary. No one chased IT.</div>`,
      right: () => stageBox('Read back from targets', 'T+2m 16s', auto.map(s => `<span class="g">✓</span> ${s.padEnd(4, ' ')} account <span class="s">${esc(uname)}</span> matches HR · ${by.get(s).filter(o => o.action === 'grant').length} entitlement(s) match`), .1, .25) + stageBox('Audit trail', 'T+2m 20s', ['event.received   HR-S… <span class="m">prev</span> ' + fh('a').slice(0, 10) + '…', `op.succeeded ×${plan.length - tk.length}  <span class="m">chained</span>`, 'approval.approved', 'event.completed  <span class="g">✓ chain intact</span>'], 1.9, .3) },
    { k: 'Outcome', dur: 0, t: 140, final: true }
  ];
  const res = [...by.entries()].map(([s, ops]) => ({ sys: s, what: ops.map(o => o.action === 'create' ? 'Account created' : o.action === 'ticket' ? 'Ticket: ' + entName(o.ent) : 'Granted ' + entName(o.ent) + (D.ent[o.ent].sensitive ? ' (approved)' : '')), result: isManual(s) ? 'Ticket SD-90412 opened' : 'Created', attempts: s === 'CLM' ? 2 : 1, at: s === 'DIR' ? 4 : s === 'CLM' ? 134 : 6 + auto.indexOf(s) * 2, cls: isManual(s) ? 'in' : 'ok' }));
  return {
    kind: 'joiner', steps, worker: w, plan, res,
    kpis: [['Accounts created', creates, ''], ['Access grants', grants, ''], ['Systems touched', by.size, ''], ['Time to provision', '2m 20s', 'str'], ['Manual process (typical)', '3 days', 'str', 1], ['Retries handled', 1, '']],
    head: `Maya Levin is ready for day one. ${creates} accounts and ${grants} access grants were set up in 2 min 20 s, with no tickets passed between teams.`,
    subh: `Everything she needs on Sunday is live and checked. The one sensitive item was approved by the Head of Claims on her phone. The building badge is with ServiceDesk, the only system with no API.`,
    without: ['~3 days', [['HR emails IT a start form', 'Someone retypes it into six ticket queues.'], ['Each app owner works their own queue', 'Day one: no ClaimsCore, no VPN, badge at reception.'], ['Fraud access approved by email', 'Nobody can find the approval at audit time.']]],
    with: ['2m 20s', [['One HR event drives every system', 'Access comes from rules, not from forms.'], ['Only sensitive access asks a person', 'One tap on the approver\u2019s phone.'], ['Failures heal themselves', 'The ClaimsCore rate limit was retried automatically.']]]
  };
}
function scnMover() {
  const w = D.w['W19001']; const old = { dept: 'Claims', title: 'Claims Analyst' }, nw = { dept: 'Finance', title: 'Accounts Payable Specialist' };
  const oldE = birthright(old.dept, old.title, 'Employee').map(b => b.ent), newB = birthright(nw.dept, nw.title, 'Employee'), newE = newB.map(b => b.ent);
  const keep = newE.filter(e => oldE.includes(e)), add = newE.filter(e => !oldE.includes(e)), rem = oldE.filter(e => !newE.includes(e));
  const sod = SOD.find(([a, b]) => (rem.includes(a) && add.includes(b)) || (rem.includes(b) && add.includes(a)));
  const mgr = D.workers.find(x => x.dept === 'Finance' && /Controller/.test(x.title) && x.status === 'active') || D.workers[1];
  const remSys = [...new Set(rem.map(e => D.ent[e].system_id))], addSys = [...new Set(add.map(e => D.ent[e].system_id))];
  const lostSys = remSys.filter(s => !newE.some(e => D.ent[e].system_id === s));
  const newAcc = addSys.filter(s => !oldE.some(e => D.ent[e].system_id === s) && !isManual(s));
  const plan = [...rem.map(e => ({ sys: D.ent[e].system_id, action: 'revoke', ent: e })), ...lostSys.map(s => ({ sys: s, action: 'disable', ent: '' })), { sys: 'DIR', action: 'update', ent: '' }, ...newAcc.map(s => ({ sys: s, action: 'create', ent: '' })), ...add.map(e => ({ sys: D.ent[e].system_id, action: 'grant', ent: e }))];
  const lanes = []; let d = .3;
  rem.forEach((e, i) => lanes.push({ sys: D.ent[e].system_id, kind: 'off', d: .3 + i * .3, dur: .8, end: 1.1 + i * .3, label: 'revoke · ' + entName(e), res: '✓ removed' }));
  lostSys.forEach((s, i) => lanes.push({ sys: s, kind: 'off', d: 1.5 + i * .2, dur: .7, end: 2.2 + i * .2, label: 'disable · no access left', res: '✓ disabled' }));
  lanes.push({ sys: 'DIR', kind: 'ok', d: .5, dur: .9, end: 1.4, label: 'update · dept, title, manager', res: '✓ updated' });
  const gate = 2.6; addSys.forEach((s, i) => { const g = add.filter(e => D.ent[e].system_id === s).length; lanes.push({ sys: s, kind: 'ok', d: gate + i * .3, dur: 1.1, end: gate + 1.1 + i * .3, label: (newAcc.includes(s) ? 'create · ' : '') + g + ' grant' + (g > 1 ? 's' : ''), res: newAcc.includes(s) ? '✓ created' : '✓ granted' }); });
  const steps = [
    { k: 'HR change', dur: 7000, t: 0, cap: 'HR records Daniel\u2019s move from Claims to Finance.', sub: 'Same person, same identity. Only his department, title and manager change.',
      left: () => `<div class="hrcard fadein"><div class="hh">PeopleHub · Job change<span>effective today</span></div><dl><dt>Name</dt><dd>Daniel Ortiz</dd><dt>Department</dt><dd><span class="muted" style="text-decoration:line-through">Claims</span> → <b class="a-ap" style="animation-delay:.8s">Finance</b></dd><dt>Job title</dt><dd><span class="muted" style="text-decoration:line-through">Claims Analyst</span> → <b class="a-ap" style="animation-delay:1.3s">Accounts Payable Specialist</b></dd><dt>Manager</dt><dd><span class="muted" style="text-decoration:line-through">${esc(wName(w?.manager_id))}</span> → <b class="a-ap" style="animation-delay:1.8s">${esc(wName(mgr.worker_id))}</b></dd></dl></div>`,
      right: () => stageBox('POST /hr/events · webhook received', 'T+0.0s', ['{', J('event_type', 'mover'), J('employee_no', 'W19001'), J('department', 'Claims → Finance'), J('job_title', 'Claims Analyst → Accounts Payable Specialist'), J('effective_date', 'today'), '}'], .1, .16) + stageBox('Match identity', 'T+0.3s', ['employee_no = W19001  <span class="g">1 match: dortiz</span>', '<span class="g">✓</span> same person, keep identity and username'], 1.6, .35) },
    { k: 'Access diff', dur: 8000, t: 1, cap: 'Gantry compares the access he has with the access his new role should have.', sub: `${keep.length} items stay, ${add.length} are added and ${rem.length} are removed. Without this, people keep collecting access every time they move.`,
      left: () => `<ul class="diffl">${[...keep.map(e => ['keep', '=', e]), ...add.map(e => ['add', '+', e]), ...rem.map(e => ['rem', '−', e])].map(([c, o, e], i) => `<li class="${c} fadein" style="animation-delay:${.25 + i * .22}s"><span class="op">${o}</span>${esc(entName(e))}<span class="s">${esc(sysName(D.ent[e].system_id))}</span></li>`).join('')}</ul>`,
      right: () => stageBox('Diff: current access vs. new birthright', 'T+1.0s', [`have  = { ${oldE.join(', ')} }`, `want  = { ${newE.join(', ')} }`, `<span class="g">add</span>    = { ${add.join(', ')} }`, `<span class="r">remove</span> = { ${rem.join(', ')} }`, `<span class="m">${lostSys.join(', ')} account left with no access → disable it too</span>`], .1, .35) },
    { k: 'SoD check', dur: 8000, t: 1.2, cap: 'Before anything runs, the plan is checked against separation-of-duties rules.', sub: sod ? `Holding ${entName(sod[0])} and ${entName(sod[1])} together is a fraud risk. So the old access goes first, and the new access only after that is confirmed.` : 'No risky combinations found.',
      left: () => sod ? `<div class="callout er fadein"><b>Risky pair: ${esc(sod[2])}</b><br>${esc(sod[3])}</div><div class="callout ok fadein" style="animation-delay:1.6s"><b>Fix: remove first, then grant.</b><br>Daniel never holds both, not even for a minute.</div>
        <svg viewBox="0 0 420 120" class="fadein" style="animation-delay:2.2s;width:100%;height:auto" role="img" aria-label="Timeline: Claims adjuster access ends before AP invoice entry starts, so there is no overlap"><style>.tl{font:11px Archivo,sans-serif;fill:#5A554C}</style>
          <text class="tl" x="0" y="14">Typical manual move</text><rect x="0" y="20" width="250" height="12" rx="2" fill="#AF2318" opacity=".8"/><text x="4" y="30" style="font:9.5px Archivo;fill:#fff">Claims adjuster</text><rect x="120" y="36" width="300" height="12" rx="2" fill="#2A6E46" opacity=".8"/><text x="300" y="46" style="font:9.5px Archivo;fill:#fff">AP invoice entry</text><rect x="120" y="18" width="130" height="32" fill="none" stroke="#AF2318" stroke-dasharray="3 2"/><text class="tl" x="130" y="62" style="fill:#AF2318">overlap: days</text>
          <text class="tl" x="0" y="82">Gantry</text><rect x="0" y="88" width="140" height="12" rx="2" fill="#AF2318" opacity=".8"/><text x="4" y="98" style="font:9.5px Archivo;fill:#fff">Claims adjuster</text><rect x="146" y="104" width="274" height="12" rx="2" fill="#2A6E46" opacity=".8"/><text x="300" y="114" style="font:9.5px Archivo;fill:#fff">AP invoice entry</text><line x1="143" x2="143" y1="84" y2="118" stroke="#1C1A17"/><text class="tl" x="152" y="97">gate: removal confirmed</text></svg>` : '',
      right: () => stageBox('Separation-of-duties rules · ' + SOD.length, 'T+1.2s', [...SOD.map(([a, b, n]) => (sod && sod[0] === a && sod[1] === b) ? `<span class="r">✗ ${a} + ${b}</span>  ${esc(n)} <span class="y">conflict if granted first</span>` : `<span class="g">✓</span> ${a} + ${b}  <span class="m">not affected</span>`), '<span class="y">→ ordering: revoke CLM-ADJ, MAIL-SHCLM → confirm → grant ERP-*</span>'], .1, .3) },
    { k: 'Provision', dur: 8500, t: 3, cap: 'Old access is removed, confirmed, and then the Finance access is granted.', sub: 'The ERP grants wait until ClaimsCore confirms the removal.',
      left: () => `<div class="mini">Daniel's access, live</div><ul class="chk">${rem.map((e, i) => chkItem(entName(e), 1.1 + i * .3, 'active', 'removed', 1)).join('')}${lostSys.map((s, i) => chkItem(sysName(s) + ' account', 2.2 + i * .2, 'enabled', 'disabled', 1)).join('')}${add.map((e, i) => chkItem(entName(e), gate + 1.1 + addSys.indexOf(D.ent[e].system_id) * .3, 'waiting', 'granted')).join('')}</ul>`,
      right: () => `<div class="stage-h" style="color:#fff;padding:0 0 4px">Connectors <span class="ms" style="margin-left:auto;color:var(--inkmu);font-family:var(--mono);font-size:11.5px">revokes → gate → grants</span></div><div class="lanes">${lanes.map(laneHTML).join('')}</div><div class="stage fadein" style="animation-delay:2.3s;margin-top:6px"><div class="stage-b"><span class="y">gate:</span> revokes confirmed by read-back → release grants</div></div>` },
    { k: 'Verify', dur: 7000, t: 14, cap: 'Read-back confirms the new state and the audit record is written.', sub: 'The finance controller can see what changed and why.',
      left: () => `<div class="callout ok fadein">Daniel starts in Finance with the right access, and without his Claims access.</div><div class="hrcard fadein" style="animation-delay:.8s"><div class="hh">Access now<span>verified</span></div><dl>${newE.map(e => `<dt>${esc(sysName(D.ent[e].system_id))}</dt><dd>${esc(entName(e))}</dd>`).join('')}</dl></div>`,
      right: () => stageBox('Read back from targets', 'T+12s', [...remSys.map(s => `<span class="g">✓</span> ${s} no Claims entitlements left`), ...addSys.map(s => `<span class="g">✓</span> ${s} entitlements match the Finance rules`), '<span class="g">✓</span> SoD re-check: 0 conflicts'], .1, .3) + stageBox('Audit trail', 'T+14s', ['event.received → ' + plan.length + ' ops → event.completed', '<span class="g">✓ chain intact</span>'], 1.8, .3) },
    { k: 'Outcome', dur: 0, t: 14, final: true }
  ];
  const by = groupBySys(plan); const res = [...by.entries()].map(([s, ops]) => ({ sys: s, what: ops.map(o => o.action === 'revoke' ? 'Removed ' + entName(o.ent) : o.action === 'disable' ? 'Account disabled (no access left)' : o.action === 'update' ? 'Department, title and manager updated' : o.action === 'create' ? 'Account created' : 'Granted ' + entName(o.ent)), result: ops.some(o => o.action === 'disable') ? 'Disabled' : ops.some(o => o.action === 'revoke') ? 'Removed' : ops.some(o => o.action === 'create') ? 'Created' : ops.some(o => o.action === 'update') ? 'Updated' : 'Granted', attempts: 1, at: ops.some(o => o.action === 'revoke' || o.action === 'disable') ? 3 : ops.some(o => o.action === 'update') ? 4 : 10, cls: ops.some(o => ['revoke', 'disable'].includes(o.action)) ? 'er' : 'ok' }));
  return {
    kind: 'mover', steps, worker: w, plan, res, mover: { nw, mgr: mgr.worker_id, add, rem, lostSys, newAcc },
    kpis: [['Access removed', rem.length + lostSys.length, ''], ['Access grants', add.length, ''], ['Accounts created', newAcc.length, ''], ['Toxic combinations held', 0, 'zero', 0, ' min'], ['Time to provision', '14s', 'str'], ['Manual process (typical)', '5 days', 'str', 1]],
    head: `Daniel Ortiz moved to Finance with exactly the access the new role needs. His Claims access was gone ${rem.length ? 'before' : 'as'} the Finance access arrived.`,
    subh: `${rem.length} entitlements removed, his ClaimsCore account disabled, ${add.length} Finance entitlements granted and the directory updated, in 14 seconds. He never held the claims-and-payments combination.`,
    without: ['~5 days of overlap', [['New access is requested, old access is forgotten', 'People collect permissions with every move.'], ['For days he could create a claim and pay it', 'A textbook segregation-of-duties failure.'], ['Auditors find it months later', 'In the yearly access review, if at all.']]],
    with: ['0 min overlap', [['Access follows the role automatically', 'The diff comes from rules, not from memory.'], ['Remove first, then grant', 'The SoD check sets the order of operations.'], ['Every change is in the audit trail', 'One record shows what was removed and why.']]]
  };
}
function scnLeaver() {
  const w = D.w['W19002']; const accs = D.accounts.filter(a => a.worker_id === 'W19002'); const orphan = D.accounts.find(a => a.username === 'rnavon_test');
  const reports = D.workers.filter(x => x.manager_id === 'W19002' && x.status === 'active'); const mgr = D.w[w.manager_id];
  const ents = accs.flatMap(a => (D.entsBy[a.account_id] || []).map(g => g.ent_id));
  const order = ['DIR', ...accs.map(a => a.system_id).filter(s => s !== 'DIR')];
  const plan = order.map(s => ({ sys: s, action: isManual(s) ? 'ticket' : 'disable', ent: '', acc: D.accBy['W19002|' + s]?.account_id })).concat(orphan ? [{ sys: 'DWH', action: 'disable', ent: '', acc: orphan.account_id, orphan: 1 }] : []);
  const lanes = []; lanes.push({ sys: 'DIR', kind: 'off', d: .3, dur: .9, end: 1.2, label: 'disable · revoke all sessions', res: '✓ disabled' });
  plan.slice(1).forEach((p, i) => { const st = 1.4 + i * .25; if (p.action === 'ticket') lanes.push({ sys: p.sys, kind: 'ticket', d: st, dur: 2, end: st + 2, label: 'ticket · disable ' + (p.sys === 'BDG' ? 'badge' : 'mainframe user'), res: 'SD-907' + (20 + i) + ' open' }); else lanes.push({ sys: p.sys, kind: 'off', d: st, dur: .8, end: st + .8, label: p.orphan ? 'disable · rnavon_test (orphan)' : p.sys === 'MAIL' ? 'convert to shared · delegate' : 'disable', res: '✓ disabled' }); });
  const autoN = plan.filter(p => p.action !== 'ticket').length;
  const steps = [
    { k: 'HR event', dur: 7000, t: 0, cap: 'HR records that Ruth\u2019s last day is today at 17:00.', sub: 'Gantry holds the event until 17:00 sharp, so she can finish her day.',
      left: () => `<div class="hrcard fadein"><div class="hh">PeopleHub · Termination<span>effective 17:00 today</span></div><dl><dt>Name</dt><dd>Ruth Navon</dd><dt>Job title</dt><dd>Senior Underwriter</dd><dt>Last day</dt><dd class="new">Fri 11 Dec 2026, 17:00</dd><dt>Reason</dt><dd>Resignation</dd><dt>Direct reports</dt><dd>${reports.length}</dd></dl></div>`,
      right: () => stageBox('POST /hr/events · webhook received', 'T−2m (16:58)', ['{', J('event_type', 'leaver'), J('employee_no', 'W19002'), J('effective_at', '2026-12-11T17:00:00+02:00'), J('immediate', 'false', 'n'), '}'], .1, .16) + stageBox('Scheduler', '17:00:00', ['<span class="y">held until effective time</span> … 2m', '<span class="g">✓</span> 17:00:00 released to the engine'], 1.5, .5) },
    { k: 'Find everything', dur: 8000, t: 1, cap: 'Gantry finds every account Ruth has, including one nobody remembered.', sub: 'Name matching finds a test account in the warehouse that is not linked to her identity.',
      left: () => `<div class="mini">Ruth's footprint</div><ul class="diffl">${accs.map((a, i) => `<li class="keep fadein" style="animation-delay:${.2 + i * .22}s"><span class="op">•</span>${esc(sysName(a.system_id))}<span class="s mono">${esc(a.username)}</span></li>`).join('')}${orphan ? `<li class="rem fadein" style="animation-delay:${.4 + accs.length * .22}s"><span class="op">!</span>Analytics Warehouse <b>&nbsp;not linked</b><span class="s mono">rnavon_test</span></li>` : ''}</ul>`,
      right: () => stageBox('Inventory across 10 connectors', 'T+0.4s', [...accs.map(a => `<span class="g">✓</span> ${a.system_id.padEnd(4, ' ')} ${esc(a.username)}  <span class="m">linked · ${(D.entsBy[a.account_id] || []).length} entitlement${(D.entsBy[a.account_id] || []).length === 1 ? '' : 's'}</span>`), orphan ? `<span class="y">?</span> DWH  rnavon_test  <span class="y">unlinked · name similarity 0.93 · last login 2 Sep</span>` : '', '<span class="m">→ orphan candidate added to the plan, reconciliation finding RC-5001</span>'], .1, .25) },
    { k: 'Plan & handover', dur: 8000, t: 1.4, cap: 'Sign-in is closed first. Her work is handed to her manager, not deleted.', sub: 'The directory goes first because it controls single sign-on to everything else.',
      left: () => `<div class="hrcard fadein"><div class="hh">Handover to ${esc(wName(mgr?.worker_id))}<span>automatic</span></div><dl><dt>Direct reports</dt><dd>${reports.length} moved to ${esc(wName(mgr?.worker_id))}</dd><dt>Mailbox</dt><dd>Converted to shared, delegated for 30 days</dd><dt>Files</dt><dd>Ownership transferred</dd><dt>Badge</dt><dd>Deactivated by ServiceDesk ticket</dd></dl></div>`,
      right: () => `<div class="stage fadein"><div class="stage-h">Deprovisioning plan · ${plan.length} operations<span class="ms">T+1.4s</span></div><div class="stage-b">${plan.map((p, i) => SL('', `<span class="m">${p2(i + 1)}</span> ${p.sys.padEnd(4, ' ')} ${p.action.padEnd(7, ' ')} ${i === 0 ? '<span class="y">first: kill sessions + tokens</span>' : p.action === 'ticket' ? '<span class="m">no API → ServiceDesk ticket</span>' : p.orphan ? '<span class="y">orphan rnavon_test</span>' : '<span class="m">after DIR</span>'}`, .2 + i * .18)).join('')}</div></div>` },
    { k: 'Deprovision', dur: 8500, t: 3, cap: 'Every account is closed in seconds, the forgotten test account too.', sub: 'Accounts are disabled, not deleted, so the audit history stays intact.',
      left: () => `<div class="mini">Ruth's access, live</div><ul class="chk">${lanes.map(l => l.kind === 'ticket' ? `<li class="wait"><span class="bx"></span>${esc(sysName(l.sys))}<span class="st">${esc(l.res)}</span></li>` : chkItem(sysName(l.sys) + (l.label.includes('orphan') ? ' (rnavon_test)' : ''), l.end, 'enabled', 'disabled', 1)).join('')}</ul>`,
      right: () => `<div class="stage-h" style="color:#fff;padding:0 0 4px">Connectors <span class="ms" style="margin-left:auto;color:var(--inkmu);font-family:var(--mono);font-size:11.5px">17:00:01 → 17:00:09</span></div><div class="lanes">${lanes.map(laneHTML).join('')}</div><div class="stage"><div class="stage-h">Engine log<span class="ms">priority queue: security first</span></div><div class="stage-b">${[[.5, '<span class="n">17:00:01</span> DIR  accountStatus=disabled <span class="g">ok</span>'], [1, '<span class="n">17:00:01</span> DIR  revoke refresh tokens · sign out 3 sessions <span class="g">ok</span>'], [1.6, '<span class="n">17:00:02</span> MAIL convert to shared · delegate to ' + esc(D.w[w.manager_id]?.username || 'manager') + ' <span class="g">ok</span>'], [2.6, '<span class="n">17:00:04</span> PAS, BDG → ServiceDesk tickets opened'], [3.4, '<span class="n">17:00:05</span> DWH  ALTER USER rnavon_test NOLOGIN <span class="g">ok</span>']].map(([d, t]) => SL('', t, d)).join('')}</div></div>` },
    { k: 'Verify', dur: 7000, t: 9, cap: 'Four minutes later someone tries her password. It is refused everywhere.', sub: 'The reconciliation finding for the orphan account closes itself.',
      left: () => `<div class="hrcard fadein"><div class="hh">17:04 · sign-in attempt<span>VPN portal</span></div><dl><dt>User</dt><dd class="mono">rnavon</dd><dt>Result</dt><dd><span class="bdg er">Blocked: account disabled</span></dd></dl></div><div class="callout ok fadein" style="animation-delay:1s">All ${autoN} automated accounts are disabled. The 2 manual tickets are tracked with ServiceDesk.</div>`,
      right: () => stageBox('Read back from targets', 'T+9s', [...plan.filter(p => p.action !== 'ticket').map(p => `<span class="g">✓</span> ${p.sys.padEnd(4, ' ')} ${p.orphan ? 'rnavon_test' : 'rnavon'} status=disabled`), '<span class="g">✓</span> RC-5001 orphan finding resolved'], .1, .22) + stageBox('Audit trail', 'T+10s', ['event.completed  <span class="g">✓ chain intact</span>'], 2, .3) },
    { k: 'Outcome', dur: 0, t: 9, final: true }
  ];
  const res = plan.map((p, i) => ({ sys: p.sys, what: [p.action === 'ticket' ? (p.sys === 'BDG' ? 'Badge deactivation ticket' : 'Mainframe user disable ticket') : p.orphan ? 'Orphan test account rnavon_test disabled' : p.sys === 'DIR' ? 'Disabled, all sessions and tokens revoked' : p.sys === 'MAIL' ? 'Disabled, mailbox shared with manager' : 'Account disabled'], result: p.action === 'ticket' ? 'Ticket SD-907' + (20 + i - 1) + ' open' : 'Disabled', attempts: 1, at: i === 0 ? 1 : 2 + i, cls: p.action === 'ticket' ? 'in' : 'er' }));
  return {
    kind: 'leaver', steps, worker: w, plan, res, orphan,
    kpis: [['Accounts disabled', autoN, ''], ['Access removed', ents.length, ''], ['Systems touched', new Set(plan.map(p => p.sys)).size, ''], ['Orphaned accounts left', 0, 'zero'], ['Time to deprovision', '9s', 'str'], ['Manual process (typical)', '3+ days', 'str', 1]],
    head: `Ruth Navon is locked out everywhere 9 seconds after her last day ended, including a test account nobody remembered.`,
    subh: `${autoN} accounts disabled and ${ents.length} entitlements removed. ${reports.length ? `Her ${reports.length === 1 ? 'direct report moved' : reports.length + ' direct reports moved'} to ${wName(mgr?.worker_id)}, who also gets` : `${wName(mgr?.worker_id)} gets`} access to her mailbox. The badge and mainframe user are with ServiceDesk.`,
    without: ['Accounts live for days, some forever', [['IT disables the directory login', 'App accounts with their own passwords stay open.'], ['rnavon_test stays live', 'An unowned account with warehouse access.'], ['Mailbox deleted, customer emails lost', 'Or kept open with her password.']]],
    with: ['9 seconds, zero orphans', [['Sessions killed first', 'Single sign-on is closed before anything else.'], ['Orphans found by matching', 'The test account was linked and disabled.'], ['Work handed over, not lost', 'Reports, mailbox and files go to her manager.']]]
  };
}
const SCN_BUILD = { joiner: scnJoiner, mover: scnMover, leaver: scnLeaver };

/* ---------- player ---------- */
VIEWS.scenario = (arg) => {
  const [kind0, stepArg] = (arg || '').split('/'); const kind = SCN_BUILD[kind0] ? kind0 : 'joiner';
  if (SCN.kind !== kind || !SCN.def) { SCN.kind = kind; SCN.i = 0; }
  SCN.def = SCN_BUILD[kind](); if (stepArg !== undefined && stepArg !== '' && !isNaN(+stepArg)) SCN.i = Math.max(0, Math.min(SCN.def.steps.length - 1, +stepArg - 1));
  return page({
    crumbs: [['Live scenario']], title: 'Live scenario', tipKey: 'Live scenario', desc: 'Pick a story and watch it run end to end. The left side is what people see. The right side is the engine.',
    body: `<div class="scn-pick" role="group" aria-label="Choose a scenario">${Object.entries(SCN_META).map(([k, m]) => `<button type="button" class="spick" aria-pressed="${k === kind}" data-kind="${k}" data-tip="${m.tip}"><span class="av" style="background:${m.col}" aria-hidden="true">${initials(m.who)}</span><span><b>${m.t}: ${m.who}</b><span>${m.sub}</span></span></button>`).join('')}</div>
    <div class="scn-bar"><button type="button" class="btn" id="scnPrev" aria-label="Previous step">${ic('prev')}</button><button type="button" class="btn pri" id="scnPlay">${ic('pause')}<span>Pause</span></button><button type="button" class="btn" id="scnNext" aria-label="Next step">${ic('next')}</button>
      <div class="scn-steps" id="scnSteps" role="group" aria-label="Scenario steps" data-tip="Scenario steps" tabindex="0"></div><span class="simclock" id="scnClock" aria-live="off"></span></div>
    <div id="scnStage" aria-live="polite"></div>`
  });
};
VIEWS['scenario:mount'] = () => {
  $$('.spick').forEach(b => b.onclick = () => { location.hash = '#/scenario/' + b.dataset.kind; });
  $('#scnPlay').onclick = () => SCN.playing ? scnPause() : scnResume();
  $('#scnPrev').onclick = () => scnGo(SCN.i - 1); $('#scnNext').onclick = () => scnGo(SCN.i + 1);
  scnGo(SCN.i);
};
function scnRender() {
  const def = SCN.def, st = def.steps[SCN.i];
  $('#scnSteps').innerHTML = def.steps.map((s, i) => `<button type="button" class="${i < SCN.i ? 'done' : i === SCN.i ? 'cur' : ''}" data-i="${i}" aria-label="Step ${i + 1}: ${s.k}"${i === SCN.i ? ' aria-current="step"' : ''}><span class="fill" style="animation-duration:${s.dur}ms"></span>${i + 1}. ${s.k}</button>`).join('');
  $$('#scnSteps button').forEach(b => b.onclick = () => { scnGo(+b.dataset.i); });
  const simT = st.t; $('#scnClock').textContent = st.final ? 'done' : 'T+' + (simT < 60 ? simT + 's' : dur(simT));
  const stage = $('#scnStage'); stage.classList.toggle('scn-paused', !SCN.playing);
  if (st.final) { stage.innerHTML = finaleHTML(def); finaleMount(stage); scnCommit(def); }
  else stage.innerHTML = `<div class="split"><section class="pane" aria-labelledby="pl-h"><div class="pane-h"><span id="pl-h">What people see</span>${ib('What people see', 'What people see')}<span class="r">Step ${SCN.i + 1} of ${def.steps.length - 1}</span></div><div class="pane-b"><p class="scap fadein">${esc(st.cap)}<small>${esc(st.sub)}</small></p>${st.left()}</div></section>
    <section class="pane eng" aria-labelledby="pr-h"><div class="pane-h"><span id="pr-h">Behind the scenes</span>${ib('Behind the scenes', 'Behind the scenes')}<span class="r">Gantry engine</span></div><div class="pane-b">${st.right()}</div></section></div>`;
  tipify($('#main'));
  const pb = $('#scnPlay'); pb.innerHTML = st.final ? `${ic('retry')}<span>Replay</span>` : SCN.playing ? `${ic('pause')}<span>Pause</span>` : `${ic('play')}<span>Play</span>`;
  $('#scnPrev').disabled = SCN.i === 0; $('#scnNext').disabled = st.final;
  const cur = $('#scnSteps .cur .fill'); if (cur) cur.style.animationPlayState = SCN.playing ? 'running' : 'paused';
}
function scnGo(i) {
  if (i < 0 || i >= SCN.def.steps.length) return; clearTimeout(SCN.timer); SCN.i = i; const st = SCN.def.steps[i];
  SCN.playing = !st.final; SCN.left = st.dur; SCN.t0 = Date.now(); if (SCN.playing) SCN.timer = setTimeout(() => scnGo(SCN.i + 1), st.dur);
  scnRender(); if (st.final) { const h = $('#finH'); if (h) h.focus({ preventScroll: true }); $('#scnStage').scrollIntoView({ block: 'start', behavior: 'smooth' }); }
}
function scnPause() { if (SCN.def.steps[SCN.i].final) return scnReplay(); clearTimeout(SCN.timer); SCN.left -= Date.now() - SCN.t0; SCN.playing = false; scnSync(); }
function scnResume() { if (SCN.def.steps[SCN.i].final) return scnReplay(); SCN.playing = true; SCN.t0 = Date.now(); SCN.timer = setTimeout(() => scnGo(SCN.i + 1), Math.max(300, SCN.left)); scnSync(); }
function scnReplay() { scnGo(0); window.scrollTo(0, 0); }
function scnSync() { const s = $('#scnStage'); if (s) s.classList.toggle('scn-paused', !SCN.playing); const cur = $('#scnSteps .cur .fill'); if (cur) cur.style.animationPlayState = SCN.playing ? 'running' : 'paused'; const pb = $('#scnPlay'); if (pb && !SCN.def.steps[SCN.i].final) pb.innerHTML = SCN.playing ? `${ic('pause')}<span>Pause</span>` : `${ic('play')}<span>Play</span>`; }
function scnStop() { clearTimeout(SCN.timer); SCN.playing = false; }
/* ---------- outcome screen + committing the run to the session ---------- */
const NEXT = { joiner: 'mover', mover: 'leaver', leaver: 'joiner' };
function finaleHTML(def) {
  const evId = L.scn[def.kind] || '(writing…)';
  const steps = def.steps.filter(s => !s.final);
  const tsim = t => t < 60 ? 'T+' + t + 's' : 'T+' + dur(t);
  return `<section class="finale" aria-labelledby="finH" id="finale">
    <div class="fin-hero"><div class="fin-badge" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      <div class="fin-ht"><span class="fin-k">Outcome · ${SCN_META[def.kind].t} · ${esc(SCN_META[def.kind].who)}</span><h2 id="finH" tabindex="-1">${esc(def.head)}</h2><p>${esc(def.subh)}</p></div></div>
    <div class="fin-kpis" role="list">${def.kpis.map(([k, v, t, illus, unit]) => `<div class="fkpi" role="listitem" tabindex="0" data-tip="${esc(k)}"><div class="k">${esc(k)}${illus ? '<span class="illus">illustrative</span>' : ''}</div><div class="v${t === 'zero' ? ' zero' : k.startsWith('Time') ? ' acc' : ''}">${t === 'str' ? esc(v) : `<span class="cnt" data-to="${v}">${v}</span>`}${unit ? `<span class="u">${unit}</span>` : ''}</div></div>`).join('')}</div>
    <div class="fin-body">
      <div class="fin-res"><h3>Per-system results ${ib('Per-system results', 'Per-system results')}</h3>${tw('Per-system results', `<table class="t"><thead><tr><th>System</th><th>What changed</th><th>Result</th><th class="num">Attempts</th><th class="num">Done at</th></tr></thead><tbody>${def.res.map(r => `<tr><td data-l="System">${sysChip(r.sys)}</td><td data-l="What changed">${r.what.map(esc).join('<br>')}</td><td data-l="Result"><span class="bdg ${r.cls}">${esc(r.result)}</span></td><td class="num" data-l="Attempts">${r.attempts}</td><td class="num mono" data-l="Done at">${tsim(r.at)}</td></tr>`).join('')}</tbody></table>`)}</div>
      <div class="fin-recap"><h3>What happened ${ib('What happened', 'What happened')}</h3><ol>${steps.map((s, i) => `<li><button type="button" data-jump="${i}"><span class="rn" aria-hidden="true">${i + 1}</span><span class="rt"><b>${esc(s.k)}<i>${tsim(s.t)}</i></b><span>${esc(s.cap)}</span></span></button></li>`).join('')}</ol></div>
    </div>
    <div class="fin-cmp" aria-label="Before and after"><div class="fcmp bad"><div class="fcmp-h"><span class="tag">Without Gantry</span><b>Tickets, email and memory</b>${ib('Before and after', 'Before and after')}</div><p class="big">${esc(def.without[0])}</p><ul>${def.without[1].map(([b, s]) => `<li><span><b>${esc(b)}</b><span>${esc(s)}</span></span></li>`).join('')}</ul></div>
      <div class="fcmp good"><div class="fcmp-h"><span class="tag">With Gantry</span><b>One HR event, every system</b></div><p class="big">${esc(def.with[0])}</p><ul>${def.with[1].map(([b, s]) => `<li><span><b>${esc(b)}</b><span>${esc(s)}</span></span></li>`).join('')}</ul></div></div>
    <div class="fin-audit"><span class="k">Evidence</span><span>Event record <a class="mono" id="finEv" href="#/event/${esc(evId)}">${esc(evId)}</a></span><span>Audit trail <a id="finAud" href="#/audit/${esc(evId)}">${def.plan.length + 2}+ chained records</a></span><span class="muted">This run was written to the live data: it now appears in HR events, the queue, the audit trail and SQL.</span></div>
    <div class="fin-cta"><button type="button" class="btn" data-fin-replay>${ic('retry')}Replay</button><a class="btn pri" href="#/scenario/${NEXT[def.kind]}">Next: ${SCN_META[NEXT[def.kind]].t} scenario ${ic('arrow')}</a><a class="btn" href="#/events/new/${def.kind}">${ic('plus')}Try it yourself</a><a class="btn" id="finEv2" href="#/event/${esc(evId)}">Open the event record</a></div>
  </section>`;
}
function finaleMount(root) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.querySelectorAll('.cnt').forEach(el => { const to = +el.dataset.to; if (reduce || !to) { el.textContent = fmt(to); return; } const t0 = performance.now(), d = 1000; el.textContent = '0'; const tick = n => { const p = Math.min(1, (n - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(Math.round(to * e)); if (p < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  root.querySelectorAll('[data-jump]').forEach(b => b.onclick = () => { scnGo(+b.dataset.jump); window.scrollTo(0, 0); });
  root.querySelectorAll('[data-fin-replay]').forEach(b => b.onclick = scnReplay);
}
function scnCommit(def) {
  if (L.scn[def.kind] && D.ev[L.scn[def.kind]]) return;
  const total = def.steps.find(s => s.final).t, base = nowMs() - total * 1000 - 3000, T = s => tsOf(base + s * 1000);
  const evId = nid('HR-S'); let w = def.worker;
  if (def.kind === 'joiner') {
    w = { worker_id: 'W2' + String(1000 + L.workers.length + 1), first_name: 'Maya', last_name: 'Levin', email: w.username + '@kestrel-mutual.example', username: w.username, dept: 'Claims', title: 'Fraud Investigator', location: 'Tel Aviv HQ', manager_id: w.manager_id, employment_type: 'Employee', status: 'active', hire_date: '2026-12-13', term_date: '', _s: 1 };
    L.workers.push(w); D.workers.push(w); reindex();
  }
  const e = { event_id: evId, worker_id: w.worker_id, event_type: def.kind, source: 'PeopleHub HR feed (guided scenario)', received_at: T(0), effective_date: def.kind === 'joiner' ? '2026-12-13' : nowTs().slice(0, 10), old_dept: def.kind === 'mover' ? 'Claims' : '', new_dept: def.kind === 'joiner' ? 'Claims' : def.kind === 'mover' ? 'Finance' : '', old_title: def.kind === 'mover' ? 'Claims Analyst' : '', new_title: def.kind === 'mover' ? 'Accounts Payable Specialist' : def.kind === 'joiner' ? 'Fraud Investigator' : '', status: 'in_progress', completed_at: '', _s: 1 };
  L.events.push(e); D.events.push(e); L.scn[def.kind] = evId;
  audit('hr-feed', 'event.received', evId, `${def.kind} for ${w.worker_id}`, evId, T(0));
  const atOf = sys => (def.res.find(r => r.sys === sys) || {}).at || 5;
  let tk = 0;
  def.plan.forEach((p, i) => {
    const manual = isManual(p.sys); const sens = p.action === 'grant' && D.ent[p.ent]?.sensitive;
    const fin = sens ? total - 6 : atOf(p.sys) + i * .2;
    const o = { op_id: nid('OP-S'), event_id: evId, worker_id: w.worker_id, system_id: p.sys, action: manual ? 'ticket' : p.action, ent_id: p.ent || '', status: manual ? 'waiting_on_ticket' : 'succeeded', attempts: p.sys === 'CLM' && def.kind === 'joiner' && !sens ? 2 : 1, queued_at: T(1.9), started_at: T(Math.max(2, fin - 1.2)), finished_at: manual ? '' : T(fin), error_code: p.sys === 'CLM' && def.kind === 'joiner' && !sens ? 'HTTP_429' : '', error_message: p.sys === 'CLM' && def.kind === 'joiner' && !sens ? 'Rate limited by ClaimsCore API (120 req/min). Retried automatically.' : '', ticket_id: manual ? 'SD-' + (def.kind === 'leaver' ? 90720 : 90412) + (tk++) : '', rule: p.rule || '', acc: p.acc || '', revoke: 0, dep: [], _s: 1, _fail: [] };
    if (manual) o._end = Date.now() + 45000;
    L.ops.push(o); D.ops.push(o);
    audit('engine', 'op.queued', o.op_id, `${o.action} ${o.ent_id} on ${o.system_id}`.replace(/\s+/g, ' '), evId, T(1.9));
    if (sens) { const ap = { approval_id: nid('AP-S'), event_id: evId, op_id: o.op_id, worker_id: w.worker_id, ent_id: p.ent, approver_role: D.ent[p.ent].approver_role, requested_at: T(2.1), decided_at: T(130), decision: 'approved', decided_by: 'Ronit Barak (' + D.ent[p.ent].approver_role + ')', _s: 1 }; L.approvals.push(ap); D.approvals.push(ap); audit(ap.decided_by, 'approval.approved', ap.approval_id, `${p.ent} for ${w.worker_id}`, evId, T(130)); }
    if (o.error_code) audit('connector:CLM', 'op.retry_scheduled', o.op_id, 'attempt 1 failed HTTP_429; retry in 2s', evId, T(fin - 2));
    if (manual) audit('connector:' + p.sys, 'ticket.opened', o.op_id, `${o.ticket_id} assigned to ServiceDesk`, evId, T(fin));
    else { audit('connector:' + p.sys, 'op.succeeded', o.op_id, `attempts=${o.attempts}`, evId, T(fin)); reindex(); effect(o); }
  });
  if (def.kind === 'mover') { fx({ t: 'wp', id: w.worker_id, p: { dept: 'Finance', title: 'Accounts Payable Specialist', manager_id: def.mover.mgr } }); }
  if (def.kind === 'leaver') {
    fx({ t: 'wp', id: w.worker_id, p: { status: 'terminated', term_date: nowTs().slice(0, 10) } });
    D.workers.filter(x => x.manager_id === 'W19002').forEach(x => fx({ t: 'wp', id: x.worker_id, p: { manager_id: w.manager_id } }));
    const f = D.recon.find(x => x.finding_id === 'RC-5001'); if (f && f.status !== 'resolved') { patchRc(f, { status: 'resolved' }); audit('reconciler', 'recon.resolved', f.finding_id, 'orphan rnavon_test disabled by ' + evId, evId, T(total)); }
  }
  reindex(); evRecalc(e); save(); updateNav(); engineKick();
  $$('#finEv,#finEv2').forEach(a => { a.href = '#/event/' + evId; if (a.id === 'finEv') a.textContent = evId; }); const fa = $('#finAud'); if (fa) fa.href = '#/audit/' + evId;
}
/* ---------- HR events ---------- */
const EVF = { type: 'all', status: 'all', q: '', page: 0 };
VIEWS.events = (arg) => {
  if (arg && arg.startsWith('new')) return newEventView(arg.split('/')[1]);
  let list = [...D.events].sort((a, b) => P(b.received_at) - P(a.received_at));
  const cnt = k => k === 'all' ? list.length : list.filter(e => e.event_type === k).length;
  if (EVF.type !== 'all') list = list.filter(e => e.event_type === EVF.type);
  if (EVF.status !== 'all') list = list.filter(e => e.status === EVF.status);
  if (EVF.q) { const q = EVF.q.toLowerCase(); list = list.filter(e => (e.event_id + ' ' + wName(e.worker_id) + ' ' + e.new_dept + ' ' + e.old_dept).toLowerCase().includes(q)); }
  const per = 25, pages = Math.max(1, Math.ceil(list.length / per)); EVF.page = Math.min(EVF.page, pages - 1); const pg = list.slice(EVF.page * per, EVF.page * per + per);
  return page({
    crumbs: [['HR events']], title: 'HR events', tipKey: 'HR events', desc: 'Every change from PeopleHub, the HR source of truth, and what the engine did with it.',
    acts: `<a class="btn pri" href="#/events/new">${ic('plus')}Simulate HR event</a>`,
    body: `<section class="pn" aria-label="HR events list"><div class="fbar"><div class="seg" role="group" aria-label="Event type">${['all', 'joiner', 'mover', 'leaver', 'attribute_change'].map(k => `<button type="button" data-ty="${k}" aria-pressed="${EVF.type === k}">${k === 'all' ? 'All' : ETYPE[k]}<span class="c">${cnt(k)}</span></button>`).join('')}</div>
      <label>Status <select id="evSt">${['all', 'completed', 'in_progress', 'awaiting_approval', 'needs_attention'].map(s => `<option value="${s}"${EVF.status === s ? ' selected' : ''}>${s === 'all' ? 'Any' : s.replace(/_/g, ' ')}</option>`).join('')}</select></label>
      <label style="flex:1"><span class="sr">Search events</span><input type="search" id="evQ" placeholder="Search by person, event ID or department" value="${esc(EVF.q)}"></label></div>
      ${pg.length ? tw('HR events table', evTable(pg)) : '<div class="empty"><b>No events match</b>Try another filter.</div>'}
      <div class="pager"><span>${fmt(list.length)} events · page ${EVF.page + 1} of ${pages}</span><span><button class="btn sm" id="evPrev"${EVF.page ? '' : ' disabled'}>Previous</button> <button class="btn sm" id="evNext"${EVF.page < pages - 1 ? '' : ' disabled'}>Next</button></span></div></section>`
  });
};
VIEWS['events:mount'] = (arg) => {
  if (arg && arg.startsWith('new')) return newEventMount(arg.split('/')[1]);
  $$('[data-ty]').forEach(b => b.onclick = () => { EVF.type = b.dataset.ty; EVF.page = 0; rerender(); });
  $('#evSt').onchange = e => { EVF.status = e.target.value; EVF.page = 0; rerender(); };
  let t; $('#evQ').oninput = e => { clearTimeout(t); t = setTimeout(() => { EVF.q = e.target.value; EVF.page = 0; rerender(); $('#evQ').focus(); const v = $('#evQ').value; $('#evQ').setSelectionRange(v.length, v.length); }, 250); };
  $('#evPrev').onclick = () => { EVF.page--; rerender(); }; $('#evNext').onclick = () => { EVF.page++; rerender(); };
  live(() => rerender());
};

/* event detail */
function opRow(o, i) { return `<tr class="click" data-op="${o.op_id}" tabindex="0"><td class="num">${i + 1}</td><td>${sysChip(o.system_id)}</td><td>${esc(actLabel(o))}${o.ent_id && D.ent[o.ent_id]?.sensitive ? ' <span class="sens">sensitive</span>' : ''}</td><td>${opStatusBadge(o.status === 'queued' && L.paused[o.system_id] ? 'blocked' : o.status)}</td><td class="num">${o.attempts || 0}</td><td class="nowrap">${o.finished_at ? fTs(P(o.finished_at)) : '–'}</td></tr>`; }
function evOutcome(e) {
  const ops = D.opsBy[e.event_id] || [], ok = ops.filter(o => o.status === 'succeeded');
  const n = a => ok.filter(o => o.action === a).length; const tt = evTTP(e);
  const items = e.event_type === 'leaver' ? [['Accounts disabled', n('disable') + ok.filter(o => o.action === 'ticket').length], ['Systems touched', new Set(ops.map(o => o.system_id)).size], ['Time to deprovision', dur(tt)]]
    : e.event_type === 'mover' ? [['Access removed', n('revoke') + n('disable')], ['Access grants', n('grant')], ['Time to provision', dur(tt)]]
      : [['Accounts created', n('create')], ['Access grants', n('grant') + ok.filter(o => o.action === 'ticket' && o.ent_id).length], ['Time to provision', dur(tt)]];
  return items;
}
VIEWS.event = (id) => {
  const e = D.ev[id]; if (!e) return page({ crumbs: [['HR events', '#/events'], ['Not found']], title: 'Event not found', body: `<div class="note wa">${ic('warn')}<div>No event with ID <span class="mono">${esc(id)}</span>. It may have been cleared with Reset demo data.</div></div>` });
  const w = D.w[e.worker_id] || {}; const ops = D.opsBy[e.event_id] || []; const done = ops.filter(o => ['succeeded', 'cancelled'].includes(o.status)).length;
  const aps = D.approvals.filter(a => a.event_id === id); const auditN = D.audit.filter(a => a.ref === id).length;
  const outcome = e.status === 'completed' ? `<div class="livebox" style="border-color:var(--ok-bd);background:var(--ok-bg)"><b>${ic('check')} Done.</b> ${e.event_type === 'leaver' ? `${esc(wName(e.worker_id))} has no working access left in any automated system.` : e.event_type === 'mover' ? `${esc(wName(e.worker_id))} has the access of a ${esc(e.new_title)} in ${esc(e.new_dept)}, and the old access is gone.` : `${esc(wName(e.worker_id))} has every account and access grant the rules give a ${esc(e.new_title)}.`} Completed ${fT(P(e.completed_at))}.</div>` : '';
  return page({
    crumbs: [['HR events', '#/events'], [e.event_id]], title: `${ETYPE[e.event_type]}: ${esc(wName(e.worker_id))}`, tipKey: 'HR event',
    desc: `${esc(w.title || '')}${w.dept ? ' · ' + esc(w.dept) : ''} · ${esc(e.source)} · received ${fT(P(e.received_at))}`,
    acts: `<a class="btn" href="#/audit/${e.event_id}">${ic('audit')}Audit trail (${auditN})</a><a class="btn" href="#/queue">Open queue</a>`,
    body: `${outcome}<div class="kpis">${kpi('Status', evStatusBadge(e.status), { key: 'Event progress', d: `<b>${done}</b> of ${ops.length} operations finished` })}${evOutcome(e).map(([k, v]) => kpi(k, v)).join('')}${kpi('Pending approvals', aps.filter(a => a.decision === 'pending').length, { d: aps.length + ' requested' })}</div>
    <div class="prog" role="progressbar" aria-label="Event progress" aria-valuemin="0" aria-valuemax="${ops.length}" aria-valuenow="${done}"><i style="width:${ops.length ? 100 * done / ops.length : 100}%"></i></div>
    <div class="grid g32"><div>${panel('Event plan', 'Event plan', tw('Event plan table', `<table class="t"><thead><tr><th class="num">#</th><th>System</th><th>Operation</th><th>Status</th><th class="num">Attempts</th><th>Finished</th></tr></thead><tbody>${ops.map(opRow).join('')}</tbody></table>`), { np: true, sub: 'Select a row for details' })}</div>
    <div>${panel('HR record', 'HR events', `<dl class="kv"><dt>Event ID</dt><dd class="mono">${e.event_id}</dd><dt>Person</dt><dd>${esc(wName(e.worker_id))} <span class="mono muted">${e.worker_id}</span></dd><dt>Username</dt><dd class="mono">${esc(w.username || '')}</dd>${e.event_type === 'mover' ? `<dt>Department</dt><dd>${esc(e.old_dept)} → <b>${esc(e.new_dept)}</b></dd><dt>Title</dt><dd>${esc(e.old_title)} → <b>${esc(e.new_title)}</b></dd>` : `<dt>Department</dt><dd>${esc(w.dept || '')}</dd><dt>Title</dt><dd>${esc(w.title || '')}</dd>`}<dt>Effective</dt><dd>${esc(e.effective_date)}</dd><dt>Employment</dt><dd>${esc(w.employment_type || '')}</dd></dl>`)}
    ${aps.length ? `<div style="margin-top:16px">${panel('Approvals', 'Approvals', aps.map(a => `<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--bd2);flex-wrap:wrap"><span><b>${esc(entName(a.ent_id))}</b><br><span class="mini">${esc(a.approver_role)}${a.decided_by ? ' · ' + esc(a.decided_by) : ''}</span></span>${a.decision === 'pending' ? `<span><button class="btn sm pri" data-apr="${a.approval_id}" data-d="approved">Approve</button> <button class="btn sm danger" data-apr="${a.approval_id}" data-d="rejected">Reject</button></span>` : `<span class="bdg ${a.decision === 'approved' ? 'ok' : 'er'}">${a.decision}</span>`}</div>`).join(''))}</div>` : ''}</div></div>`
  });
};
VIEWS['event:mount'] = () => { bindOpRows(); $$('[data-apr]').forEach(b => b.onclick = () => { const a = D.approvals.find(x => x.approval_id === b.dataset.apr); decide(a, b.dataset.d); toast(`${b.dataset.d === 'approved' ? 'Approved' : 'Rejected'}: ${esc(entName(a.ent_id))}`); rerender(); }); live(() => { if ($('#drawer').hidden) rerender(); }); };
function bindOpRows() { $$('[data-op]').forEach(r => { r.onclick = () => opDrawer(D.op[r.dataset.op], r); r.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); opDrawer(D.op[r.dataset.op], r); } }; }); }

/* simulate form */
const FIRSTS = ['Noa', 'Eitan', 'Shira', 'Amir', 'Talia', 'Jonah', 'Priya', 'Lucas', 'Inbar', 'Omer'], LASTS = ['Peretz', 'Kaplan', 'Rosen', 'Haddad', 'Golan', 'Stern', 'Vance', 'Adler'];
const DEPT_TITLES = {}; 
function deptTitles() { if (!Object.keys(DEPT_TITLES).length) D.workers.forEach(w => { (DEPT_TITLES[w.dept] ||= new Set()).add(w.title); }); return DEPT_TITLES; }
const NF_ = { kind: 'joiner', first: 'Noa', last: 'Peretz', dept: 'Engineering', title: 'Data Engineer', etype: 'Employee', wid: '', ndept: 'Finance', ntitle: 'FP&A Analyst' };
function pickList() { const act = D.workers.filter(w => w.status === 'active' && !w._s); const out = [D.w.W19001, D.w.W19002].filter(w => w && w.status === 'active'); for (let i = 0; out.length < 40 && i < act.length; i += 17) if (!out.includes(act[i])) out.push(act[i]); return out; }
function newEventView(kind) {
  if (kind && ['joiner', 'mover', 'leaver'].includes(kind)) NF_.kind = kind;
  const dt = deptTitles(); const people = pickList(); if (!NF_.wid || !D.w[NF_.wid] || D.w[NF_.wid].status !== 'active') NF_.wid = (people.slice(2).find(w => w.dept !== NF_.ndept) || people[0]).worker_id;
  const opt = (v, cur, l) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(l || v)}</option>`;
  const k = NF_.kind;
  const fields = k === 'joiner' ? `<div class="grid g2" style="gap:0 12px"><label class="fld"><span>First name</span><input id="nfFirst" value="${esc(NF_.first)}" autocomplete="off"></label><label class="fld"><span>Last name</span><input id="nfLast" value="${esc(NF_.last)}" autocomplete="off"></label></div>
      <label class="fld"><span>Department</span><select id="nfDept">${Object.keys(dt).sort().map(d => opt(d, NF_.dept)).join('')}</select></label>
      <label class="fld"><span>Job title</span><select id="nfTitle">${[...dt[NF_.dept]].sort().map(t => opt(t, NF_.title)).join('')}</select></label>
      <label class="fld"><span>Employment type</span><select id="nfType">${opt('Employee', NF_.etype)}${opt('Contractor', NF_.etype)}</select></label>`
    : `<label class="fld"><span>Person</span><select id="nfWho">${people.map(w => opt(w.worker_id, NF_.wid, `${w.first_name} ${w.last_name} · ${w.title}, ${w.dept}`)).join('')}</select><small>A sample of current employees.</small></label>` +
    (k === 'mover' ? `<label class="fld"><span>New department</span><select id="nfDept">${Object.keys(dt).sort().map(d => opt(d, NF_.ndept)).join('')}</select></label><label class="fld"><span>New job title</span><select id="nfTitle">${[...dt[NF_.ndept]].sort().map(t => opt(t, NF_.ntitle)).join('')}</select></label>` : '');
  return page({
    crumbs: [['HR events', '#/events'], ['Simulate']], title: 'Simulate an HR event', tipKey: 'Simulate HR event', desc: 'Send a test event through the real engine running in your browser. The preview shows exactly what will happen before you send it.',
    body: `<div class="grid g2"><section class="pn" aria-labelledby="nf-h"><div class="pn-h"><h2 id="nf-h">Event</h2>${ib("Simulate HR event", "Event")}</div><div class="pn-b">
      <div class="seg" role="group" aria-label="Event type" style="margin-bottom:14px">${['joiner', 'mover', 'leaver'].map(x => `<button type="button" data-nk="${x}" aria-pressed="${k === x}">${ETYPE[x]}</button>`).join('')}</div>
      ${fields}<button type="button" class="btn pri" id="nfGo">${ic('arrow')}Send to Gantry</button><p class="mini" style="margin-top:10px">The event is processed live: watch it in the queue, approve sensitive items, or pause a connector to see the queue back up.</p></div></section>
      <section class="pn" aria-labelledby="pv-h"><div class="pn-h"><h2 id="pv-h">What will happen</h2>${ib('Rule preview', 'What will happen')}</div><div class="pn-b" id="nfPrev"></div></section></div>`
  });
}
function nfPreview() {
  const k = NF_.kind; let html = '';
  if (k === 'joiner') { const plan = planJoiner({ dept: NF_.dept, title: NF_.title, employment_type: NF_.etype }); const ents = plan.filter(p => p.ent); html = `<p><b>${plan.filter(p => p.action === 'create').length} accounts</b> and <b>${ents.length} access grants</b> across ${new Set(plan.map(p => p.sys)).size} systems.</p><ul class="diffl">${ents.map(p => `<li class="add"><span class="op">+</span>${esc(entName(p.ent))}${D.ent[p.ent].sensitive ? ' <span class="sens">needs approval</span>' : ''}${isManual(p.sys) ? ' <span class="bdg in">ticket</span>' : ''}<span class="s">${esc(sysName(p.sys))}</span></li>`).join('')}</ul>`; }
  else if (k === 'mover') { const w = D.w[NF_.wid]; const d = moverDiff(w, NF_.ndept, NF_.ntitle); const s = sodCheck([...d.keep, ...d.add, ...d.remove]); html = `<p>${esc(w.first_name)} moves from <b>${esc(w.dept)}</b> to <b>${esc(NF_.ndept)}</b>.</p><ul class="diffl">${d.keep.map(e => `<li class="keep"><span class="op">=</span>${esc(entName(e))}<span class="s">keeps</span></li>`).join('')}${d.add.map(e => `<li class="add"><span class="op">+</span>${esc(entName(e))}${D.ent[e].sensitive ? ' <span class="sens">needs approval</span>' : ''}<span class="s">${esc(sysName(D.ent[e].system_id))}</span></li>`).join('')}${d.remove.map(e => `<li class="rem"><span class="op">−</span>${esc(entName(e))}<span class="s">${esc(sysName(D.ent[e].system_id))}</span></li>`).join('')}</ul>${d.extra.length ? `<p class="mini">${d.extra.length} item(s) granted outside the rules are left for the access review.</p>` : ''}${s.length ? `<div class="callout er" style="margin-top:10px">SoD: ${esc(s[0][2])}. Removals run first, so the two are never held together.</div>` : ''}`; }
  else { const w = D.w[NF_.wid]; const plan = planLeaver(w); html = `<p>All <b>${plan.length}</b> enabled accounts of ${esc(w.first_name)} ${esc(w.last_name)} will be disabled. The directory goes first, to cut single sign-on.</p><ul class="diffl">${plan.map(p => `<li class="rem"><span class="op">−</span>${esc(sysName(p.sys))}${p.action === 'ticket' ? ' <span class="bdg in">ticket</span>' : ''}<span class="s mono">${esc(w.username)}</span></li>`).join('')}</ul>`; }
  $('#nfPrev').innerHTML = html;
}
function newEventMount() {
  $$('[data-nk]').forEach(b => b.onclick = () => { location.hash = '#/events/new/' + b.dataset.nk; });
  const dt = deptTitles();
  const on = (id, f) => { const el = $(id); if (el) el.onchange = el.oninput = f; };
  on('#nfFirst', e => NF_.first = e.target.value); on('#nfLast', e => NF_.last = e.target.value); on('#nfType', e => { NF_.etype = e.target.value; nfPreview(); });
  on('#nfWho', e => { NF_.wid = e.target.value; nfPreview(); });
  on('#nfDept', e => { if (NF_.kind === 'joiner') { NF_.dept = e.target.value; NF_.title = [...dt[NF_.dept]].sort()[0]; } else { NF_.ndept = e.target.value; NF_.ntitle = [...dt[NF_.ndept]].sort()[0]; } rerender(); $('#nfDept').focus(); });
  on('#nfTitle', e => { if (NF_.kind === 'joiner') NF_.title = e.target.value; else NF_.ntitle = e.target.value; nfPreview(); });
  nfPreview();
  $('#nfGo').onclick = () => {
    let e;
    if (NF_.kind === 'joiner') { if (!NF_.first.trim() || !NF_.last.trim()) { toast('Enter a first and last name.'); return; } e = submitEvent('joiner', { first_name: NF_.first.trim(), last_name: NF_.last.trim(), dept: NF_.dept, title: NF_.title, employment_type: NF_.etype, manager_id: (D.workers.find(w => w.dept === NF_.dept && /Manager|Lead|Senior|Controller/.test(w.title)) || {}).worker_id }); NF_.first = FIRSTS[(L.n) % FIRSTS.length]; NF_.last = LASTS[(L.n * 3) % LASTS.length]; }
    else if (NF_.kind === 'mover') { if (D.w[NF_.wid].dept === NF_.ndept && D.w[NF_.wid].title === NF_.ntitle) { toast('Pick a different department or title.'); return; } e = submitEvent('mover', { worker_id: NF_.wid, dept: NF_.ndept, title: NF_.ntitle }); }
    else e = submitEvent('leaver', { worker_id: NF_.wid });
    toast(`Event <b>${e.event_id}</b> sent. Watching it live.`); location.hash = '#/event/' + e.event_id;
  };
}
/* ---------- provisioning queue ---------- */
const QF = { st: 'active', sys: 'all', page: 0 };
const QSEG = [['active', 'Active', o => ['queued', 'running', 'retrying'].includes(o.status)], ['dead_letter', 'Dead letter', o => o.status === 'dead_letter'], ['waiting_on_ticket', 'Tickets', o => o.status === 'waiting_on_ticket'], ['awaiting_approval', 'Awaiting approval', o => o.status === 'awaiting_approval'], ['succeeded', 'Succeeded', o => o.status === 'succeeded'], ['all', 'All', () => true]];
const srcLink = id => id.startsWith('RC-') ? `<a class="mono" href="#/recon">${id}</a>` : `<a class="mono" href="#/event/${id}">${id}</a>`;
VIEWS.queue = (arg) => {
  if (arg && QSEG.some(s => s[0] === arg)) QF.st = arg;
  const seg = QSEG.find(s => s[0] === QF.st); let list = D.ops.filter(seg[2]); if (QF.sys !== 'all') list = list.filter(o => o.system_id === QF.sys);
  list.sort((a, b) => (P(b.queued_at) - P(a.queued_at)) || (b.op_id > a.op_id ? 1 : -1));
  const per = 30, pages = Math.max(1, Math.ceil(list.length / per)); QF.page = Math.min(QF.page, pages - 1); const pg = list.slice(QF.page * per, QF.page * per + per);
  const c = { q: D.ops.filter(o => o.status === 'queued').length, r: D.ops.filter(o => o.status === 'running').length, rt: D.ops.filter(o => o.status === 'retrying').length, dl: D.ops.filter(o => o.status === 'dead_letter').length, tk: D.ops.filter(o => o.status === 'waiting_on_ticket').length };
  const paused = Object.keys(L.paused).filter(k => L.paused[k]);
  return page({
    crumbs: [['Provisioning queue']], title: 'Provisioning queue', tipKey: 'Provisioning queue', desc: 'Every call to every target system. Temporary failures retry on their own. Permanent ones wait in the dead-letter queue for a person.',
    acts: c.dl ? `<button class="btn" id="qReplayAll">${ic('retry')}Replay all dead letters (${c.dl})</button>` : '',
    body: `${paused.length ? `<div class="note wa">${ic('warn')}<div><b>${paused.map(sysName).join(', ')} paused.</b> New operations for ${paused.length > 1 ? 'these connectors' : 'this connector'} wait in the queue until you resume ${paused.length > 1 ? 'them' : 'it'} on the <a href="#/connectors">Connectors</a> page.</div></div>` : ''}
    <div class="kpis">${kpi('Queued', c.q, { key: 'Queue status', cls: 'in' })}${kpi('Running', c.r, { key: 'Queue status', cls: 'in' })}${kpi('Retrying', c.rt, { key: 'Retry policy', cls: c.rt ? 'wa' : 'ok', d: 'Backoff 2s → 4s → 8s → 16s' })}${kpi('Dead-letter queue', c.dl, { cls: c.dl ? 'er' : 'ok' })}${kpi('Open tickets', c.tk, { key: 'Queue status', cls: 'in', d: 'Manual systems' })}</div>
    <section class="pn" aria-label="Operations"><div class="fbar"><div class="seg" role="group" aria-label="Status">${QSEG.map(([k, l, f]) => `<button type="button" data-qs="${k}" aria-pressed="${QF.st === k}">${l}<span class="c">${D.ops.filter(f).length}</span></button>`).join('')}</div>
    <label>System <select id="qSys"><option value="all">All systems</option>${D.systems.map(s => `<option value="${s.system_id}"${QF.sys === s.system_id ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>${ib('Retry policy', 'Retry policy')}</div>
    ${pg.length ? tw('Operations table', `<table class="t"><thead><tr><th>Operation</th><th>Source</th><th>Person</th><th>System</th><th>Action</th><th>Status</th><th class="num">Attempts</th><th>Queued</th><th>Last error</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${pg.map(o => `<tr class="click" data-op="${o.op_id}" tabindex="0"><td class="mono">${o.op_id}</td><td>${srcLink(o.event_id)}</td><td>${esc(o.worker_id ? wName(o.worker_id) : (D.acc[o.acc]?.username || '—'))}</td><td>${sysChip(o.system_id)}</td><td>${esc(actLabel(o))}</td><td>${opStatusBadge(o.status === 'queued' && L.paused[o.system_id] ? 'blocked' : o.status)}</td><td class="num">${o.attempts}</td><td class="nowrap">${fT(P(o.queued_at))}</td><td class="mono" style="max-width:260px;color:${o.status === 'dead_letter' ? 'var(--er)' : 'var(--mu)'}">${esc(o.error_code)}</td><td class="nowrap">${o.status === 'dead_letter' ? `<button class="btn sm" data-replay="${o.op_id}">Replay</button>` : o.status === 'waiting_on_ticket' ? `<button class="btn sm" data-close-t="${o.op_id}">Close ticket</button>` : o.status === 'awaiting_approval' ? `<a class="btn sm" href="#/approvals">Review</a>` : ''}</td></tr>`).join('')}</tbody></table>`) : `<div class="empty"><b>Nothing here</b>${QF.st === 'active' ? 'The queue is empty. Every operation has finished.' : 'No operations in this state.'}</div>`}
    <div class="pager"><span>${fmt(list.length)} operations · page ${QF.page + 1} of ${pages}</span><span><button class="btn sm" id="qPrev"${QF.page ? '' : ' disabled'}>Previous</button> <button class="btn sm" id="qNext"${QF.page < pages - 1 ? '' : ' disabled'}>Next</button></span></div></section>`
  });
};
VIEWS['queue:mount'] = () => {
  $$('[data-qs]').forEach(b => b.onclick = () => { QF.st = b.dataset.qs; QF.page = 0; history.replaceState(null, '', '#/queue/' + QF.st); viewArg = QF.st; rerender(); });
  $('#qSys').onchange = e => { QF.sys = e.target.value; QF.page = 0; rerender(); };
  $('#qPrev').onclick = () => { QF.page--; rerender(); }; $('#qNext').onclick = () => { QF.page++; rerender(); };
  bindOpRows();
  $$('[data-replay]').forEach(b => b.onclick = ev => { ev.stopPropagation(); replayOp(D.op[b.dataset.replay]); toast(`Replaying <b>${b.dataset.replay}</b>`); rerender(); });
  $$('[data-close-t]').forEach(b => b.onclick = ev => { ev.stopPropagation(); closeTicket(D.op[b.dataset.closeT]); toast(`Ticket closed for <b>${b.dataset.closeT}</b>`); rerender(); });
  const ra = $('#qReplayAll'); if (ra) ra.onclick = () => { const l = D.ops.filter(o => o.status === 'dead_letter'); l.forEach(replayOp); toast(`Replaying ${l.length} operations`); rerender(); };
  live(() => { if ($('#drawer').hidden) rerender(); });
};
function payloadOf(o) {
  const w = D.w[o.worker_id] || {}; const s = D.sys[o.system_id]; const u = w.username || D.acc[o.acc]?.username || 'user';
  const E = D.ent[o.ent_id];
  if (o.action === 'ticket') return `POST /servicedesk/api/tickets\n{\n  "queue": "${s.owner_team}",\n  "summary": "${actLabel(o)} for ${u}",\n  "system": "${s.name}",\n  "requested_by": "gantry",\n  "correlation_id": "${o.op_id}"\n}`;
  if (s.protocol.startsWith('JDBC')) return o.action === 'create' ? `CREATE USER ${u} WITH LOGIN PASSWORD '<random, sent via vault>';` : o.action === 'grant' ? `GRANT ${E ? E.name.replace(' role', '') : 'role'} TO ${u};` : o.action === 'revoke' ? `REVOKE ${E ? E.name.replace(' role', '') : 'role'} FROM ${u};` : `ALTER USER ${u} NOLOGIN;`;
  if (s.protocol.includes('SCIM')) return o.action === 'create' ? `POST /scim/v2/Users\n{\n  "userName": "${u}",\n  "name": { "givenName": "${w.first_name || ''}", "familyName": "${w.last_name || ''}" },\n  "emails": [{ "value": "${w.email || ''}", "primary": true }],\n  "active": true,\n  "urn:ietf:params:scim:schemas:extension:enterprise:2.0:User": { "employeeNumber": "${o.worker_id}", "department": "${w.dept || ''}" }\n}` : o.action === 'disable' ? `PATCH /scim/v2/Users/${u}\n{ "Operations": [{ "op": "replace", "path": "active", "value": false }] }` : `PATCH /scim/v2/Groups/${o.ent_id || 'group'}\n{ "Operations": [{ "op": "${o.action === 'revoke' ? 'remove' : 'add'}", "path": "members", "value": [{ "value": "${u}" }] }] }`;
  if (s.protocol.startsWith('LDAP') || s.protocol.startsWith('Directory')) return o.action === 'create' ? `dn: uid=${u},ou=people,dc=kestrel,dc=example\nchangetype: add\nobjectClass: inetOrgPerson\ncn: ${w.first_name || ''} ${w.last_name || ''}\nmail: ${w.email || ''}\nemployeeNumber: ${o.worker_id}\ndepartmentNumber: ${w.dept || ''}` : o.action === 'disable' ? `dn: uid=${u},ou=people,dc=kestrel,dc=example\nchangetype: modify\nreplace: accountStatus\naccountStatus: disabled\n-\n# then: revoke refresh tokens and sign out all sessions` : o.action === 'update' ? `dn: uid=${u},ou=people,dc=kestrel,dc=example\nchangetype: modify\nreplace: departmentNumber\ndepartmentNumber: ${w.dept || ''}\n-\nreplace: title\ntitle: ${w.title || ''}` : `dn: cn=${o.ent_id},ou=groups,dc=kestrel,dc=example\nchangetype: modify\n${o.action === 'revoke' ? 'delete' : 'add'}: member\nmember: uid=${u},ou=people,dc=kestrel,dc=example`;
  return `${o.action === 'create' ? 'POST' : o.action === 'disable' || o.action === 'update' ? 'PATCH' : o.action === 'revoke' ? 'DELETE' : 'PUT'} /api/v2/users/${o.action === 'create' ? '' : u}${o.ent_id ? '/roles/' + o.ent_id : ''}\nAuthorization: Bearer demo-token-not-real\nIdempotency-Key: ${o.op_id}\n${o.action === 'create' ? `{\n  "login": "${u}",\n  "employee_no": "${o.worker_id}",\n  "department": "${w.dept || ''}"\n}` : o.action === 'disable' ? '{ "status": "disabled" }' : ''}`;
}
function opDrawer(o, opener) {
  if (!o) return; const att = [];
  const st = P(o.started_at) || P(o.queued_at);
  for (let i = 1; i <= Math.max(o.attempts, 0); i++) { const last = i === o.attempts; const ok = last && o.status === 'succeeded'; att.push(`<li class="${ok ? 'ok' : (!last || o.status === 'dead_letter' || o.status === 'retrying') ? 'er' : ''}"><b>Attempt ${i}</b> · ${ok ? 'succeeded' : last && o.status === 'running' ? 'running' : last && o.status === 'waiting_on_ticket' ? 'ticket opened ' + esc(o.ticket_id) : esc(o.error_code || 'failed')}${!ok && o.error_message && (!last || o.status !== 'running') ? `<br><span class="mini">${esc(o.error_message)}</span>` : ''}${i < o.attempts ? `<br><span class="mini">backoff ${2 ** i}s</span>` : ''}</li>`); }
  if (o.status === 'retrying') att.push(`<li><b>Attempt ${o.attempts + 1}</b> · scheduled</li>`);
  const btn = o.status === 'dead_letter' ? `<button class="btn pri" id="drReplay">${ic('retry')}Replay</button>` : o.status === 'waiting_on_ticket' ? `<button class="btn pri" id="drTicket">Close ticket</button>` : o.status === 'awaiting_approval' ? `<a class="btn pri" href="#/approvals">Go to approvals</a>` : '';
  openDrawer(`${drHead(`<span class="mono">${o.op_id}</span>`, esc(actLabel(o)) + ' · ' + esc(sysName(o.system_id)))}<div class="dr-b">
    <dl class="kv"><dt>Status</dt><dd>${opStatusBadge(o.status)}</dd><dt>Source</dt><dd>${srcLink(o.event_id)}</dd><dt>Person</dt><dd>${esc(o.worker_id ? wName(o.worker_id) : '—')}</dd><dt>System</dt><dd>${sysChip(o.system_id)} <span class="mini">${esc(D.sys[o.system_id].protocol)}</span></dd>${o.ent_id ? `<dt>Entitlement</dt><dd>${esc(entName(o.ent_id))} <span class="mono muted">${o.ent_id}</span>${D.ent[o.ent_id]?.sensitive ? ' <span class="sens">sensitive</span>' : ''}</dd>` : ''}${o.rule ? `<dt>Why</dt><dd>${esc(o.rule)}</dd>` : ''}<dt>Queued</dt><dd>${fT(P(o.queued_at))}:${p2(new Date(P(o.queued_at)).getUTCSeconds())}</dd><dt>Finished</dt><dd>${o.finished_at ? fT(P(o.finished_at)) + ' · took ' + dur((P(o.finished_at) - st) / 1000) : '–'}</dd>${o.ticket_id ? `<dt>Ticket</dt><dd class="mono">${o.ticket_id}</dd>` : ''}</dl>
    <h3 class="sec">Request sent to the target</h3><pre class="code">${esc(payloadOf(o))}</pre>
    <h3 class="sec">Attempts ${ib('Retry policy', 'Retry policy')}</h3>${att.length ? `<ul class="attempts">${att.join('')}</ul>` : '<p class="mini">Not started yet.</p>'}</div>${btn ? `<div class="dr-f">${btn}</div>` : ''}`, opener);
  const r = $('#drReplay'); if (r) r.onclick = () => { replayOp(o); closeDrawer(); toast(`Replaying <b>${o.op_id}</b>`); rerender(); };
  const t = $('#drTicket'); if (t) t.onclick = () => { closeTicket(o); closeDrawer(); rerender(); };
}

/* ---------- approvals ---------- */
VIEWS.approvals = () => {
  const pend = D.approvals.filter(a => a.decision === 'pending').sort((a, b) => P(a.requested_at) - P(b.requested_at)), dec = D.approvals.filter(a => a.decision !== 'pending').sort((a, b) => P(b.decided_at) - P(a.decided_at));
  const dts = dec.map(a => (P(a.decided_at) - P(a.requested_at)) / 1000); const overdue = pend.filter(a => nowMs() - P(a.requested_at) > 4 * 3600e3).length;
  return page({
    crumbs: [['Approvals']], title: 'Approvals', tipKey: 'Approvals', desc: 'Only sensitive entitlements wait for a person. Everything else in the same event keeps running.',
    body: `<div class="kpis">${kpi('Pending approvals', pend.length, { cls: pend.length ? 'wa' : 'ok' })}${kpi('Overdue', overdue, { key: 'Approval SLA', cls: overdue ? 'er' : 'ok', d: 'Older than 4 working hours' })}${kpi('Median decision time', dur(median(dts)), { key: 'Approval SLA', cls: 'in' })}${kpi('Approved', pct(dec.filter(a => a.decision === 'approved').length, dec.length, 0), { key: 'Decided', cls: 'ok', d: `${dec.length} decisions` })}</div>
    ${panel('Pending', 'Pending', pend.length ? tw('Pending approvals table', `<table class="t"><thead><tr><th>Request</th><th>Person</th><th>Entitlement</th><th>Approver</th><th>Waiting</th><th>Event</th><th><span class="sr">Decision</span></th></tr></thead><tbody>${pend.map(a => { const age = (nowMs() - P(a.requested_at)) / 1000; const w = D.w[a.worker_id] || {}; return `<tr><td class="mono">${a.approval_id}</td><td class="person"><b>${esc(wName(a.worker_id))}</b><span>${esc(w.title || '')} · ${esc(w.dept || '')}</span></td><td>${esc(entName(a.ent_id))} <span class="sens">sensitive</span><br><span class="mini">${esc(sysName(D.ent[a.ent_id].system_id))}</span></td><td>${esc(a.approver_role)}</td><td class="nowrap">${age > 4 * 3600 ? `<span class="bdg er">${dur(age)}</span>` : dur(age)}</td><td><a class="mono" href="#/event/${a.event_id}">${a.event_id}</a></td><td class="nowrap"><button class="btn sm pri" data-apr="${a.approval_id}" data-d="approved">Approve</button> <button class="btn sm danger" data-apr="${a.approval_id}" data-d="rejected">Reject</button></td></tr>`; }).join('')}</tbody></table>`) : '<div class="empty"><b>Nothing waiting</b>Every sensitive request has a decision.</div>', { np: true, sub: 'You are acting as every approver in this demo' })}
    <div style="margin-top:16px">${panel('Decided', 'Decided', tw('Decided approvals table', `<table class="t"><thead><tr><th>Request</th><th>Person</th><th>Entitlement</th><th>Decision</th><th>By</th><th>Took</th></tr></thead><tbody>${dec.slice(0, 40).map(a => `<tr><td class="mono">${a.approval_id}</td><td>${esc(wName(a.worker_id))}</td><td>${esc(entName(a.ent_id))}</td><td><span class="bdg ${a.decision === 'approved' ? 'ok' : 'er'}">${a.decision}</span></td><td>${esc(a.decided_by)}</td><td>${dur((P(a.decided_at) - P(a.requested_at)) / 1000)}</td></tr>`).join('')}</tbody></table>`), { np: true })}</div>`
  });
};
VIEWS['approvals:mount'] = () => { $$('[data-apr]').forEach(b => b.onclick = () => { const a = D.approvals.find(x => x.approval_id === b.dataset.apr); decide(a, b.dataset.d); toast(`${b.dataset.d === 'approved' ? 'Approved' : 'Rejected'} <b>${esc(entName(a.ent_id))}</b> for ${esc(wName(a.worker_id))}. ${b.dataset.d === 'approved' ? 'The operation is running now.' : 'The operation was cancelled.'}`); rerender(); }); live(() => rerender()); };
Object.assign(TIPS, { 'Queued': 'Operations waiting to start. They start as soon as their connector has capacity and anything they depend on has finished.', 'Running': 'Operations being sent to a target system right now.', 'Retrying': 'Operations that hit a temporary error and are waiting for their next automatic attempt.', 'Open tickets': 'Manual systems with no API. The engine opened a ServiceDesk ticket and waits for it to be closed.', 'Overdue': 'Pending requests older than the 4-hour approval target.', 'Median decision time': 'The middle value of the time from request to decision for decided approvals.', 'Approved': 'The share of decided requests that were approved.', 'Status': 'Where this event stands overall.', 'HR record': 'The HR data the event carried.' });
/* ---------- connectors ---------- */
function spark(sid) { const n = 14, vals = []; for (let i = n - 1; i >= 0; i--) { const t = Date.UTC(2026, 11, 11) - i * DAY; vals.push(D.ops.filter(o => o.system_id === sid && P(o.queued_at) >= t && P(o.queued_at) < t + DAY).length); } const mx = Math.max(1, ...vals); return `<svg class="spark" viewBox="0 0 140 30" preserveAspectRatio="none" role="img" aria-label="Operations per day, last 14 days: ${vals.join(', ')}">${vals.map((v, i) => `<rect x="${i * 10 + 1}" y="${30 - 28 * v / mx}" width="8" height="${28 * v / mx}" fill="${SYSCOL[sid]}" opacity=".75"/>`).join('')}</svg>`; }
VIEWS.connectors = (arg) => {
  const cards = D.systems.map(s => { const c = connStats(s.system_id); const [cls, lab] = STATE[c.state]; return `<article class="conn ${c.state}" id="c-${s.system_id}" aria-labelledby="ch-${s.system_id}"><div class="conn-h"><span class="sys"><i style="background:${SYSCOL[s.system_id]}">${s.system_id}</i></span><div><h2 id="ch-${s.system_id}">${esc(s.name)}</h2><span class="cat">${esc(s.category)}</span></div><span class="bdg ${cls}">${lab}</span></div>
    <div class="cstats"><div tabindex="0" data-tip="Success rate (7 d)"><b>${s.mode === 'manual' ? '—' : pct(c.ok.length, c.done.length, 1)}</b><span>success</span></div><div tabindex="0" data-tip="p95 latency"><b>${s.mode === 'manual' ? '—' : c.p95.toFixed(1) + 's'}</b><span>p95</span></div><div tabindex="0" data-tip="Queue depth"><b>${c.depth}</b><span>in queue</span></div></div>
    ${spark(s.system_id)}
    <div class="cmeta"><span>${esc(s.protocol)}</span><span>Owner: ${esc(s.owner_team)}</span>${s.rate_limit_per_min ? `<span>Limit ${s.rate_limit_per_min}/min</span>` : ''}<span>Last op ${c.last ? ago(c.last) : '–'}</span></div>
    ${s.mode === 'manual' ? `<div class="mini">No API. Changes go to ServiceDesk as tickets with a ${dur(s.sla_minutes * 60)} target.</div>` : `<div tabindex="0" data-tip="Error budget"><div class="mini" style="display:flex;justify-content:space-between"><span>Error budget used</span><span>${Math.round(c.budget * 100)}%</span></div><div class="ebud"><i style="width:${Math.max(2, c.budget * 100)}%;background:${c.budget > .8 ? 'var(--er)' : c.budget > .5 ? '#C98A1B' : 'var(--ok)'}"></i></div></div>`}
    <div class="cact">${s.mode === 'manual' ? '' : `<button class="btn sm" data-pause="${s.system_id}">${L.paused[s.system_id] ? ic('play') + 'Resume' : ic('pause') + 'Pause'}</button><button class="btn sm" data-test="${s.system_id}">Test connection</button>`}<button class="btn sm ghost" data-cdet="${s.system_id}">Details</button></div></article>`; }).join('');
  const all = D.systems.map(s => connStats(s.system_id));
  return page({
    crumbs: [['Connectors']], title: 'Connectors', tipKey: 'Connectors', desc: '10 target systems: SCIM, LDAP, REST and SQL connectors, plus ServiceDesk tickets for systems with no API.',
    body: `<div class="kpis">${kpi('Connectors healthy', `${all.filter(c => c.state === 'healthy' || c.state === 'manual').length}<small>/ 10</small>`, { cls: 'ok' })}${kpi('Success rate (7 d)', pct(sum(all.map(c => c.ok.length)), sum(all.map(c => c.done.length))), { cls: 'ok' })}${kpi('Queue depth', sum(all.map(c => c.depth)), { cls: 'in', d: 'Across all connectors' })}${kpi('Dead-letter queue', sum(all.map(c => c.dl)), { cls: sum(all.map(c => c.dl)) ? 'er' : 'ok' })}</div><div class="cboard">${cards}</div>`
  });
};
VIEWS['connectors:mount'] = (arg) => {
  $$('[data-pause]').forEach(b => b.onclick = () => { const s = b.dataset.pause; L.paused[s] = !L.paused[s]; save(); audit('you (operator)', L.paused[s] ? 'connector.paused' : 'connector.resumed', s, sysName(s), s); toast(`${esc(sysName(s))} ${L.paused[s] ? 'paused. New operations will wait in the queue.' : 'resumed. Waiting operations start now.'}`); engineKick(); rerender(); });
  $$('[data-test]').forEach(b => b.onclick = () => { b.disabled = true; b.textContent = 'Testing…'; setTimeout(() => { const s = b.dataset.test; const c = connStats(s); toast(`${esc(sysName(s))}: connected · authenticated · ${Math.round((c.p50 || .8) * 1000 / 4)} ms round trip`); audit('you (operator)', 'connector.tested', s, 'ok', s); b.disabled = false; b.textContent = 'Test connection'; }, 900); });
  $$('[data-cdet]').forEach(b => b.onclick = () => connDrawer(b.dataset.cdet, b));
  if (arg && D.sys[arg]) setTimeout(() => { const el = $('#c-' + arg); if (el) { el.scrollIntoView({ block: 'center' }); el.style.boxShadow = '0 0 0 3px var(--ac-bd)'; } }, 50);
  live(() => { if ($('#drawer').hidden) rerender(); });
};
const MAPS = { DIR: [['employee_no', 'employeeNumber'], ['given_name + family_name', 'cn'], ['email', 'mail'], ['department', 'departmentNumber'], ['job_title', 'title'], ['manager_no', 'manager (DN lookup)']], SCIM: [['employee_no', 'enterprise:employeeNumber'], ['username', 'userName'], ['email', 'emails[primary]'], ['department', 'enterprise:department'], ['status', 'active']], REST: [['employee_no', 'employee_no'], ['username', 'login'], ['department', 'department'], ['cost_centre', 'cost_center']], JDBC: [['username', 'role name'], ['entitlement', 'GRANT target']] };
function connDrawer(sid, opener) {
  const s = D.sys[sid], c = connStats(sid); const map = sid === 'DIR' ? MAPS.DIR : s.protocol.includes('SCIM') ? MAPS.SCIM : s.protocol.includes('REST') ? MAPS.REST : s.protocol.includes('JDBC') ? MAPS.JDBC : [];
  const recent = D.ops.filter(o => o.system_id === sid).sort((a, b) => P(b.queued_at) - P(a.queued_at)).slice(0, 8);
  openDrawer(`${drHead(esc(s.name), esc(s.category) + ' · ' + esc(s.protocol))}<div class="dr-b"><dl class="kv"><dt>State</dt><dd><span class="bdg ${STATE[c.state][0]}">${STATE[c.state][1]}</span></dd><dt>Endpoint</dt><dd class="mono">${s.mode === 'manual' ? 'servicedesk.kestrel.example/api' : sid.toLowerCase() + '.kestrel.example' + (s.protocol.includes('SCIM') ? '/scim/v2' : s.protocol.includes('JDBC') ? ':5432/warehouse' : s.protocol.includes('REST') ? '/api/v2' : ':636')}</dd><dt>Auth</dt><dd>${s.protocol.includes('JDBC') ? 'Service account, password from vault' : s.protocol.startsWith('LDAP') || s.protocol.startsWith('Directory') ? 'Bind DN + client certificate' : 'OAuth2 client credentials'} · <span class="mono">vault://connectors/${sid.toLowerCase()} (demo)</span></dd><dt>Rate limit</dt><dd>${s.rate_limit_per_min ? s.rate_limit_per_min + ' requests/min, token bucket' : 'n/a'}</dd><dt>Concurrency</dt><dd>${s.mode === 'manual' ? 'n/a' : '3 in flight'}</dd><dt>Owner</dt><dd>${esc(s.owner_team)}</dd><dt>Ops (7 d)</dt><dd>${c.ops.length} · ${pct(c.ok.length, c.done.length)} success · p50 ${c.p50.toFixed(1)}s</dd></dl>
  ${map.length ? `<h3 class="sec">Attribute mapping</h3>${tw('Attribute mapping', `<table class="t"><thead><tr><th>HR field</th><th>Target attribute</th></tr></thead><tbody>${map.map(([a, b]) => `<tr><td class="mono">${a}</td><td class="mono">${b}</td></tr>`).join('')}</tbody></table>`)}` : ''}
  <h3 class="sec">Recent operations</h3>${tw('Recent operations', `<table class="t"><tbody>${recent.map(o => `<tr><td class="mono"><a href="#/queue/all">${o.op_id}</a></td><td>${esc(actLabel(o))}</td><td>${opStatusBadge(o.status)}</td></tr>`).join('')}</tbody></table>`)}</div>`, opener);
}

/* ---------- birthright rules ---------- */
const RP = { dept: 'Finance', title: 'Financial Controller' };
VIEWS.rules = () => {
  const dt = deptTitles(); const depts = Object.keys(dt).sort(); const ents = D.ents;
  if (!dt[RP.dept].has(RP.title)) RP.title = [...dt[RP.dept]][0];
  const br = birthright(RP.dept, RP.title, 'Employee');
  const cell = (d, e) => { const hits = D.rules.filter(r => r.ent_id === e.ent_id && (r.dept === '*' || r.dept === d)); if (!hits.length) return ''; const all = hits.some(r => r.title_contains === '*'); return `<span class="mdot${e.sensitive ? ' s' : ''}" title="${esc(hits.map(r => r.rule_id + (r.title_contains !== '*' ? ' (title ~ ' + r.title_contains + ')' : '')).join(', '))}" style="${all ? '' : 'opacity:.55'}"></span>`; };
  const used = ents.filter(e => D.rules.some(r => r.ent_id === e.ent_id));
  return page({
    crumbs: [['Birthright rules']], title: 'Birthright rules', tipKey: 'Birthright rules', desc: `${D.rules.length} rules decide what people get from their department and title. ${D.ents.filter(e => e.sensitive).length} of ${D.ents.length} entitlements are sensitive and always need approval.`,
    body: `<div class="grid g2" style="margin-bottom:16px">${panel('Rule preview', 'Rule preview', `<div class="grid g2" style="gap:0 12px"><label class="fld"><span>Department</span><select id="rpD">${depts.map(d => `<option${d === RP.dept ? ' selected' : ''}>${esc(d)}</option>`).join('')}</select></label><label class="fld"><span>Job title</span><select id="rpT">${[...dt[RP.dept]].sort().map(t => `<option${t === RP.title ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label></div><ul class="diffl">${br.map(b => `<li class="add"><span class="op">+</span>${esc(entName(b.ent))}${D.ent[b.ent].sensitive ? ' <span class="sens">needs approval</span>' : ''}<span class="s"><span class="mono">${b.rule.rule_id}</span> · ${esc(sysName(D.ent[b.ent].system_id))}</span></li>`).join('')}</ul>${sodCheck(br.map(b => b.ent)).map(s => `<div class="callout er" style="margin-top:8px">SoD conflict inside the rules: ${esc(s[2])}</div>`).join('')}`)}
    ${panel('Separation of duties', 'Separation of duties', tw('Separation of duties table', `<table class="t"><thead><tr><th>Pair</th><th>Why it is risky</th><th class="num">People holding both</th></tr></thead><tbody>${SOD.map(([a, b, n, why]) => { const ha = new Set(D.aents.filter(x => x.ent_id === a).map(x => D.acc[x.account_id]?.worker_id)); const both = new Set(D.aents.filter(x => x.ent_id === b).map(x => D.acc[x.account_id]?.worker_id).filter(w => w && ha.has(w))); return `<tr><td><b>${esc(n)}</b><br><span class="mono mini">${a} + ${b}</span></td><td>${esc(why)}</td><td class="num">${both.size ? `<span class="bdg er">${both.size}</span>` : '<span class="bdg ok">0</span>'}</td></tr>`; }).join('')}</tbody></table>`), { np: true })}</div>
    <div style="margin-bottom:16px">${panel('Rule matrix', 'Rule matrix', tw('Rule matrix', `<table class="t matrix"><thead><tr><th>Department</th>${used.map(e => `<th class="c" title="${esc(e.name)}"><span class="mono">${e.ent_id}</span></th>`).join('')}</tr></thead><tbody>${depts.map(d => `<tr><td class="nowrap"><b>${esc(d)}</b></td>${used.map(e => `<td class="c">${cell(d, e)}</td>`).join('')}</tr>`).join('')}</tbody></table>`), { np: true, sub: 'Filled: automatic · Outlined: needs approval · Faded: only some titles' })}</div>
    <div class="grid g2">${panel('Rules', 'Rules', tw('Rules table', `<table class="t"><thead><tr><th>Rule</th><th>Department</th><th>Title contains</th><th>Grants</th></tr></thead><tbody>${D.rules.map(r => `<tr><td class="mono">${r.rule_id}</td><td>${esc(r.dept === '*' ? 'Everyone' : r.dept)}</td><td>${esc(r.title_contains === '*' ? '–' : r.title_contains)}</td><td>${esc(entName(r.ent_id))}${D.ent[r.ent_id].sensitive ? ' <span class="sens">approval</span>' : ''}</td></tr>`).join('')}</tbody></table>`), { np: true })}
    ${panel('Entitlement catalogue', 'Entitlement catalogue', tw('Entitlement catalogue', `<table class="t"><thead><tr><th>Entitlement</th><th>System</th><th>Approver</th><th class="num">Holders</th></tr></thead><tbody>${D.ents.map(e => `<tr><td>${esc(e.name)}${e.sensitive ? ' <span class="sens">sensitive</span>' : ''}<br><span class="mono mini">${e.ent_id}</span></td><td>${esc(sysName(e.system_id))}</td><td>${esc(e.approver_role || '–')}</td><td class="num">${fmt(D.aents.filter(x => x.ent_id === e.ent_id && D.acc[x.account_id]?.status === 'enabled').length)}</td></tr>`).join('')}</tbody></table>`), { np: true })}</div>`
  });
};
VIEWS['rules:mount'] = () => { const dt = deptTitles(); $('#rpD').onchange = e => { RP.dept = e.target.value; RP.title = [...dt[RP.dept]].sort()[0]; rerender(); $('#rpD').focus(); }; $('#rpT').onchange = e => { RP.title = e.target.value; rerender(); $('#rpT').focus(); }; };

/* ---------- reconciliation ---------- */
const KIND = { orphan_account: ['Orphan account', 'er', 'disable', 'Disable account'], leaver_enabled: ['Leaver still enabled', 'er', 'disable', 'Disable account'], missing_account: ['Missing account', 'wa', 'create', 'Create account'], unexpected_entitlement: ['Access outside the rules', 'wa', 'revoke', 'Revoke access'], attribute_mismatch: ['Attribute mismatch', 'mu', 'update', 'Sync from HR'] };
const RCF = { st: 'open' };
VIEWS.recon = () => {
  const open = D.recon.filter(f => f.status === 'open'); const list = RCF.st === 'all' ? D.recon : D.recon.filter(f => RCF.st === 'open' ? ['open', 'remediating'].includes(f.status) : ['resolved', 'accepted'].includes(f.status));
  const rows = D.systems.map(s => { const accs = D.accounts.filter(a => a.system_id === s.system_id && a.status === 'enabled'); const fs = D.recon.filter(f => f.system_id === s.system_id && ['open', 'remediating'].includes(f.status)); const k = x => fs.filter(f => f.kind === x).length; return { s, n: accs.length, orphan: k('orphan_account') + k('leaver_enabled'), missing: k('missing_account'), drift: k('unexpected_entitlement') + k('attribute_mismatch'), match: accs.length - fs.filter(f => f.account_id).length }; });
  const tot = sum(rows.map(r => r.n)), mt = sum(rows.map(r => r.match));
  const lr = L.recRun ? fT(L.recRun) : fT(D.NOW - 10.5 * 3600e3);
  return page({
    crumbs: [['Reconciliation']], title: 'Reconciliation', tipKey: 'Reconciliation', desc: `Compares HR, the source of truth, with what really exists in every system. Last full run ${lr}.`,
    acts: `<button class="btn pri" id="rcRun" data-tip="Run reconciliation">${ic('refresh')}Run reconciliation</button>`,
    body: `<div id="rcProg"></div><div class="kpis">${kpi('Accounts compared', fmt(tot), { cls: 'in', d: '10 systems vs. HR' })}${kpi('Match HR exactly', pct(mt, tot), { cls: 'ok' })}${kpi('Orphaned accounts', D.recon.filter(f => ['orphan_account', 'leaver_enabled'].includes(f.kind) && ['open', 'remediating'].includes(f.status)).length, { cls: 'er' })}${kpi('Open findings', open.length, { key: 'Findings', cls: open.length ? 'wa' : 'ok' })}</div>
    <div style="margin-bottom:16px">${panel('Drift by system', 'Drift by system', tw('Drift by system table', `<table class="t"><thead><tr><th>System</th><th class="num">Enabled accounts</th><th class="num">Match HR</th><th class="num">Orphan / leaver</th><th class="num">Missing</th><th class="num">Access or attribute drift</th></tr></thead><tbody>${rows.map(r => `<tr><td>${sysChip(r.s.system_id)}</td><td class="num">${fmt(r.n)}</td><td class="num">${pct(r.match, r.n)}</td><td class="num">${r.orphan ? `<span class="bdg er">${r.orphan}</span>` : '0'}</td><td class="num">${r.missing ? `<span class="bdg wa">${r.missing}</span>` : '0'}</td><td class="num">${r.drift ? `<span class="bdg wa">${r.drift}</span>` : '0'}</td></tr>`).join('')}</tbody></table>`), { np: true })}</div>
    <section class="pn" aria-labelledby="fd-h"><div class="pn-h"><h2 id="fd-h">Findings</h2>${ib('Findings', 'Findings')}<div class="r"><div class="seg" role="group" aria-label="Finding status">${[['open', 'Open'], ['done', 'Resolved'], ['all', 'All']].map(([k, l]) => `<button type="button" data-rcs="${k}" aria-pressed="${RCF.st === k}">${l}</button>`).join('')}</div></div></div>
    ${list.length ? tw('Findings table', `<table class="t"><thead><tr><th>Finding</th><th>Type</th><th>System</th><th>Account / person</th><th>Detail</th><th>Status</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${list.map(f => { const k = KIND[f.kind]; const a = D.acc[f.account_id]; return `<tr><td class="mono">${f.finding_id}</td><td><span class="bdg ${k[1]}">${k[0]}</span></td><td>${sysChip(f.system_id)}</td><td>${a ? `<span class="mono">${esc(a.username)}</span>` : ''}${f.worker_id ? `<br><span class="mini">${esc(wName(f.worker_id))}</span>` : ''}</td><td style="max-width:340px">${esc(f.detail)}</td><td>${f.status === 'open' ? '<span class="bdg wa">Open</span>' : f.status === 'remediating' ? '<span class="bdg in run">Fixing</span>' : f.status === 'accepted' ? '<span class="bdg mu">Accepted</span>' : '<span class="bdg ok">Resolved</span>'}</td><td class="nowrap">${f.status === 'open' ? `<button class="btn sm pri" data-fix="${f.finding_id}">${k[3]}</button>${['unexpected_entitlement', 'orphan_account'].includes(f.kind) ? ` <button class="btn sm" data-acc="${f.finding_id}">Accept</button>` : ''}` : f.op_id ? `<a class="mono mini" href="#/queue/all">${f.op_id}</a>` : ''}</td></tr>`; }).join('')}</tbody></table>`) : '<div class="empty"><b>No findings</b>HR and every target system agree.</div>'}</section>`
  });
};
VIEWS['recon:mount'] = () => {
  $$('[data-rcs]').forEach(b => b.onclick = () => { RCF.st = b.dataset.rcs; rerender(); });
  $$('[data-fix]').forEach(b => b.onclick = () => { const f = D.recon.find(x => x.finding_id === b.dataset.fix); const o = remediate(f, KIND[f.kind][2]); toast(`${esc(KIND[f.kind][3])}: queued as <b>${o.op_id}</b>`); rerender(); });
  $$('[data-acc]').forEach(b => b.onclick = () => { const f = D.recon.find(x => x.finding_id === b.dataset.acc); const why = prompt('Reason for accepting this as an exception (logged in the audit trail):', 'Approved service account, owner IT Operations, review in 90 days'); if (!why) return; patchRc(f, { status: 'accepted' }); audit('you (operator)', 'recon.accepted', f.finding_id, why, f.finding_id); toast('Accepted as an exception, with your reason in the audit trail.'); rerender(); });
  $('#rcRun').onclick = () => {
    const b = $('#rcRun'); b.disabled = true; const pr = $('#rcProg'); let i = 0;
    const step = () => { if (i < D.systems.length) { pr.innerHTML = `<div class="livebox" role="status"><b>Reading ${esc(D.systems[i].name)}…</b> ${i + 1} of 10<div class="prog"><i style="width:${(i + 1) * 10}%"></i></div></div>`; i++; setTimeout(step, 260); } else { L.recRun = nowMs(); save(); const open = D.recon.filter(f => f.status === 'open').length; audit('reconciler', 'recon.run', 'RECON-' + nowTs().slice(0, 10), `10 systems, ${fmt(D.accounts.length)} accounts, ${open} open findings, 0 new`); toast(`Reconciliation finished: 0 new findings, ${open} still open.`); rerender(); } };
    step();
  };
  live(() => rerender());
};
Object.assign(TIPS, { 'Accounts compared': 'Enabled accounts read from all 10 target systems and compared with HR.', 'Match HR exactly': 'The share of enabled accounts that belong to a current worker and have exactly the access and attributes the rules expect.', 'Open findings': 'Differences between HR and the target systems that nobody has fixed or accepted yet.' });
/* ---------- audit trail ---------- */
const AF = { q: '', page: 0, chain: null };
VIEWS.audit = (ref) => {
  let list = D.audit; if (ref) list = list.filter(a => a.ref === ref || a.object_id === ref);
  if (AF.q) { const q = AF.q.toLowerCase(); list = list.filter(a => (a.action + ' ' + a.actor + ' ' + a.object_id + ' ' + a.detail).toLowerCase().includes(q)); }
  list = [...list].reverse(); const per = 40, pages = Math.max(1, Math.ceil(list.length / per)); AF.page = Math.min(AF.page, pages - 1); const pg = list.slice(AF.page * per, AF.page * per + per);
  const ev = ref && D.ev[ref];
  return page({
    crumbs: ref ? [['Audit trail', '#/audit'], [ref]] : [['Audit trail']], title: ref ? `Audit trail · ${esc(ref)}` : 'Audit trail', tipKey: 'Audit trail',
    desc: ref ? (ev ? `${ETYPE[ev.event_type]} for ${esc(wName(ev.worker_id))}: every record from HR receipt to completion. <a href="#/event/${ref}">Open the event</a>` : 'Records for this object.') : `${fmt(D.audit.length)} append-only records. Each one carries the SHA-256 hash of the record before it.`,
    acts: `<button class="btn" id="auCsv">${ic('dl')}Export CSV</button><button class="btn pri" id="auVerify" data-tip="Chain integrity">${ic('shield')}Verify chain</button>`,
    body: `<div id="auRes" role="status">${AF.chain ? chainMsg(AF.chain) : ''}</div>
    <section class="pn" aria-labelledby="ar-h"><div class="pn-h"><h2 id="ar-h">Audit records</h2>${ib('Audit records', 'Audit records')}<span class="sub">${fmt(list.length)} shown</span><div class="r"><label><span class="sr">Search the audit trail</span><input type="search" id="auQ" placeholder="Filter by action, actor or ID" value="${esc(AF.q)}" style="border:1px solid var(--mu2);border-radius:4px;padding:5px 8px;min-height:32px"></label>${ref ? '<a class="btn sm" href="#/audit">Show all</a>' : ''}</div></div>
    ${pg.length ? tw('Audit records table', `<table class="t"><thead><tr><th class="num">Seq</th><th>Time</th><th>Actor</th><th>Action</th><th>Object</th><th>Detail</th><th>Hash</th></tr></thead><tbody>${pg.map(a => `<tr><td class="num mono">${a.seq}</td><td class="nowrap">${fT(P(a.ts))}:${a.ts.slice(17, 19)}</td><td class="nowrap">${esc(a.actor)}</td><td class="mono nowrap">${esc(a.action)}</td><td class="mono nowrap">${a.ref !== a.object_id ? `<a href="#/audit/${esc(a.ref)}">${esc(a.object_id)}</a>` : esc(a.object_id)}</td><td>${esc(a.detail)}</td><td class="chain" title="prev ${esc(a.prev_hash)}">${a.hash ? esc(a.hash.slice(0, 12)) + '…' : 'hashing…'}</td></tr>`).join('')}</tbody></table>`) : '<div class="empty"><b>No records</b>Nothing matches this filter.</div>'}
    <div class="pager"><span>Page ${AF.page + 1} of ${pages}</span><span><button class="btn sm" id="auPrev"${AF.page ? '' : ' disabled'}>Newer</button> <button class="btn sm" id="auNext"${AF.page < pages - 1 ? '' : ' disabled'}>Older</button></span></div></section>`
  });
};
const chainMsg = c => c.bad ? `<div class="note wa">${ic('warn')}<div><b>Chain broken at record ${c.bad.seq}.</b> The record was changed after it was written.</div></div>` : `<div class="note" style="background:var(--ok-bg);border-color:var(--ok-bd)">${ic('shield')}<div><b class="chain-ok">Chain intact.</b> All ${fmt(c.n)} records re-hashed with SHA-256 in ${c.ms} ms. Every record points to the one before it.</div></div>`;
VIEWS['audit:mount'] = () => {
  let t; $('#auQ').oninput = e => { clearTimeout(t); t = setTimeout(() => { AF.q = e.target.value; AF.page = 0; rerender(); const q = $('#auQ'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }, 250); };
  $('#auPrev').onclick = () => { AF.page--; rerender(); }; $('#auNext').onclick = () => { AF.page++; rerender(); };
  $('#auCsv').onclick = () => download('gantry_audit_log.csv', toCSV(D.audit, ['seq', 'ts', 'actor', 'action', 'object_id', 'detail', 'prev_hash', 'hash']));
  $('#auVerify').onclick = async () => { const b = $('#auVerify'); b.disabled = true; const t0 = performance.now(); const r = await verifyChain((i, n) => { $('#auRes').innerHTML = `<div class="livebox">Verifying ${fmt(i)} of ${fmt(n)}…<div class="prog"><i style="width:${100 * i / n}%"></i></div></div>`; }); r.ms = Math.round(performance.now() - t0); AF.chain = r; $('#auRes').innerHTML = chainMsg(r); b.disabled = false; };
};

/* ---------- data & SQL (DuckDB-WASM) ---------- */
const DUCK_VER = '1.29.0';
const TBL = [['workers', () => D.workers, ['worker_id', 'first_name', 'last_name', 'email', 'username', 'dept', 'title', 'location', 'manager_id', 'employment_type', 'status', 'hire_date', 'term_date']], ['hr_events', () => D.events], ['systems', () => D.systems], ['entitlements', () => D.ents], ['birthright_rules', () => D.rules], ['accounts', () => D.accounts], ['account_entitlements', () => D.aents], ['provisioning_ops', () => D.ops], ['approvals', () => D.approvals], ['recon_findings', () => D.recon], ['audit_log', () => D.audit]];
const PRESETS = [
  ['Time to provision', `-- Time from HR event to the last automated change, per event type
WITH ev AS (
  SELECT e.event_id, e.event_type, e.received_at,
         max(o.finished_at) FILTER (WHERE o.status = 'succeeded' AND o.action <> 'ticket') AS done
  FROM hr_events e
  JOIN provisioning_ops o USING (event_id)
  GROUP BY ALL
)
SELECT event_type,
       count(*)                                                  AS events,
       round(median(epoch(done - received_at)))::INT              AS median_sec,
       round(quantile_cont(epoch(done - received_at), 0.9))::INT  AS p90_sec
FROM ev
WHERE done IS NOT NULL
GROUP BY event_type
ORDER BY median_sec;`],
  ['Connector reliability', `-- First-attempt success, retries and dead letters per connector, last 7 days
SELECT s.name AS connector, s.protocol,
       count(*)                                                     AS ops,
       round(100.0 * count(*) FILTER (WHERE o.status = 'succeeded' AND o.attempts <= 1) / count(*), 1) AS first_try_pct,
       count(*) FILTER (WHERE o.attempts > 1 AND o.status = 'succeeded') AS healed_by_retry,
       count(*) FILTER (WHERE o.status = 'dead_letter')              AS dead_letter,
       round(quantile_cont(epoch(o.finished_at - o.started_at), 0.95) FILTER (WHERE o.attempts <= 1), 1) AS p95_sec
FROM provisioning_ops o
JOIN systems s USING (system_id)
WHERE o.queued_at >= TIMESTAMP '2026-12-04 12:00:00'
GROUP BY ALL
ORDER BY first_try_pct;`],
  ['Orphaned accounts', `-- Enabled accounts with no current worker behind them
SELECT a.system_id, a.account_id, a.username, a.created_at, a.last_login,
       CASE WHEN w.worker_id IS NULL THEN 'no HR record'
            ELSE 'worker left on ' || w.term_date END AS reason
FROM accounts a
LEFT JOIN workers w ON w.worker_id = a.worker_id
WHERE a.status = 'enabled'
  AND (w.worker_id IS NULL OR w.status = 'terminated')
ORDER BY a.last_login NULLS FIRST;`],
  ['Birthright drift', `-- Expected access (rules x active workers) vs. actual access, per system
WITH expected AS (
  SELECT DISTINCT w.worker_id, r.ent_id
  FROM workers w
  JOIN birthright_rules r
    ON (r.dept = '*' OR r.dept = w.dept)
   AND (r.title_contains = '*' OR contains(w.title, r.title_contains))
  WHERE w.status = 'active' AND r.rule_id <> 'BR-05'
), actual AS (
  SELECT a.worker_id, ae.ent_id
  FROM account_entitlements ae JOIN accounts a USING (account_id)
  WHERE a.status = 'enabled' AND a.worker_id IS NOT NULL
)
SELECT en.system_id,
       count(*) FILTER (WHERE act.worker_id IS NULL)  AS missing_expected,
       count(*) FILTER (WHERE exp.worker_id IS NULL)  AS beyond_rules
FROM expected exp
FULL OUTER JOIN actual act USING (worker_id, ent_id)
JOIN entitlements en ON en.ent_id = coalesce(exp.ent_id, act.ent_id)
GROUP BY en.system_id
ORDER BY beyond_rules DESC;`],
  ['Leaver SLA', `-- How long each leaver could still sign in after the termination event
WITH lv AS (
  SELECT e.event_id, e.worker_id, e.received_at,
         max(o.finished_at) FILTER (WHERE o.action = 'disable')   AS last_disable,
         count(*) FILTER (WHERE o.status = 'waiting_on_ticket')   AS manual_open
  FROM hr_events e
  JOIN provisioning_ops o USING (event_id)
  WHERE e.event_type = 'leaver'
  GROUP BY ALL
)
SELECT lv.event_id, w.first_name || ' ' || w.last_name AS person, lv.received_at, lv.last_disable,
       epoch(lv.last_disable - lv.received_at)::INT AS exposure_sec,
       exposure_sec > 900 AS breached_15_min, lv.manual_open
FROM lv JOIN workers w USING (worker_id)
ORDER BY exposure_sec DESC NULLS LAST;`],
  ['Approval ageing', `-- Sensitive access requests: who approves and how long they take
SELECT approver_role,
       count(*)                                             AS requests,
       count(*) FILTER (WHERE decision = 'pending')         AS pending,
       count(*) FILTER (WHERE decision = 'rejected')        AS rejected,
       round(median(epoch(decided_at - requested_at)) / 60) AS median_min
FROM approvals
GROUP BY approver_role
ORDER BY pending DESC, median_min DESC;`],
  ['Daily throughput', `-- Operations per day and how they ended
SELECT queued_at::DATE AS day,
       count(*) AS ops,
       count(*) FILTER (WHERE status = 'succeeded' AND attempts <= 1) AS first_try,
       count(*) FILTER (WHERE status = 'succeeded' AND attempts > 1)  AS after_retry,
       count(*) FILTER (WHERE status = 'dead_letter')                AS dead_letter
FROM provisioning_ops
GROUP BY day
ORDER BY day DESC;`],
  ['Audit chain check', `-- Every record must point to the hash of the previous one
WITH c AS (
  SELECT seq, prev_hash, lag(hash) OVER (ORDER BY seq) AS expected_prev
  FROM audit_log
)
SELECT count(*)                                              AS records,
       count(*) FILTER (WHERE seq > 1 AND prev_hash <> expected_prev) AS broken_links
FROM c;`]
];
const SQ = { db: null, conn: null, state: 'idle', err: '', ver: -1, counts: {}, preset: 0, text: PRESETS[0][1], last: null };
let DV = 0; const _save0 = save; save = function () { DV++; _save0(); };
async function duckInit() {
  if (SQ.state === 'ready' || SQ.state === 'loading') return SQ.ready;
  SQ.state = 'loading'; updDb();
  SQ.ready = (async () => {
    try {
      const t0 = performance.now(); const duckdb = await import(`https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@${DUCK_VER}/+esm`);
      const bundle = await duckdb.selectBundle(duckdb.getJsDelivrBundles());
      const wurl = URL.createObjectURL(new Blob([`importScripts("${bundle.mainWorker}");`], { type: 'text/javascript' }));
      const db = new duckdb.AsyncDuckDB(new duckdb.VoidLogger(), new Worker(wurl)); await db.instantiate(bundle.mainModule, bundle.pthreadWorker); URL.revokeObjectURL(wurl);
      SQ.db = db; SQ.conn = await db.connect(); await syncTables(); SQ.state = 'ready'; SQ.ms = Math.round(performance.now() - t0); updDb();
    } catch (e) { SQ.state = 'err'; SQ.err = String(e && e.message || e); updDb(); console.warn('DuckDB init failed:', SQ.err); }
  })();
  return SQ.ready;
}
async function syncTables() {
  if (SQ.ver === DV) return;
  for (const [t, get, cols0] of TBL) {
    const rs = get(); const cols = cols0 || Object.keys(rs[0]).filter(k => !k.startsWith('_') && !['dep', 'rule', 'acc', 'revoke', 'ref'].includes(k) || (t === 'audit_log' && false));
    const c = t === 'provisioning_ops' ? [...cols, 'rule'].filter((x, i, a) => a.indexOf(x) === i && !['dep', 'acc', 'revoke'].includes(x)) : cols;
    await SQ.db.registerFileText(t + '.csv', toCSV(rs, c));
    await SQ.conn.query(`CREATE OR REPLACE TABLE ${t} AS SELECT * FROM read_csv('${t}.csv', header = true, auto_detect = true, sample_size = -1)`);
    SQ.counts[t] = rs.length;
  }
  SQ.ver = DV;
}
function updDb() {
  const el = $('#dbStat'); if (!el) return;
  el.className = 'dbstat ' + ({ ready: 'ready', loading: 'loading', err: 'err' }[SQ.state] || '');
  el.innerHTML = `<i></i>${SQ.state === 'ready' ? `DuckDB-WASM ${DUCK_VER} · ${TBL.length} tables · ready in ${(SQ.ms / 1000).toFixed(1)}s` : SQ.state === 'loading' ? 'Loading DuckDB-WASM and the tables…' : SQ.state === 'err' ? 'DuckDB could not load' : 'Idle'}`;
  const run = $('#sqlRun'); if (run) run.disabled = SQ.state !== 'ready';
  const tl = $('#tList'); if (tl && SQ.state === 'ready') { tl.innerHTML = `<h3>Tables</h3>` + TBL.map(([t]) => `<button type="button" data-tbl="${t}">${t}<span>${fmt(SQ.counts[t] ?? 0)}</span></button>`).join(''); $$('[data-tbl]').forEach(b => b.onclick = () => { SQ.preset = -1; SQ.text = `SELECT *\nFROM ${b.dataset.tbl}\nLIMIT 100;`; $('#sqlTa').value = SQ.text; $$('.preset').forEach(p => p.classList.remove('on')); runSql(); }); }
  if (SQ.state === 'err') { const r = $('#sqlRes'); if (r) { r.innerHTML = `<div class="sqlerr">${esc(SQ.err)}\n\nThe SQL engine loads from cdn.jsdelivr.net. Check the connection and retry.</div><div style="padding:0 16px 12px"><button class="btn" id="dbRetry">${ic('refresh')}Retry</button></div>`; $('#dbRetry').onclick = () => { SQ.state = 'idle'; duckInit().then(runSql); }; } }
}
const cell = v => v instanceof Date ? tsOf(v.getTime()) : typeof v === 'bigint' ? v.toString() : (v && typeof v === 'object' && 'toString' in v) ? String(v) : v;
async function runSql() {
  const ta = $('#sqlTa'); if (!ta) return; SQ.text = ta.value; const res = $('#sqlRes'), meta = $('#sqlMeta');
  await duckInit(); if (SQ.state !== 'ready') return; res.dataset.ok = 'x';
  try {
    await syncTables(); const t0 = performance.now(); const r = await SQ.conn.query(SQ.text.replace(/;\s*$/, '')); const ms = performance.now() - t0;
    const cols = r.schema.fields.map(f => f.name), types = r.schema.fields.map(f => String(f.type)); const all = r.toArray();
    const fmtv = (v, ty) => v == null ? null : /Timestamp/.test(ty) ? tsOf(Number(v)) : /Date/.test(ty) ? tsOf(Number(v)).slice(0, 10) : cell(v);
    SQ.last = { cols, rows: all.map(x => Object.fromEntries(cols.map((c, i) => [c, fmtv(x[c], types[i])]))) };
    meta.innerHTML = `<b>${fmt(all.length)}</b> row${all.length === 1 ? '' : 's'} · ${ms.toFixed(0)} ms${all.length > 300 ? ' · showing 300' : ''}`;
    res.innerHTML = all.length ? `<table><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${SQ.last.rows.slice(0, 300).map(x => `<tr>${cols.map((c, i) => { const v = x[c]; return `<td class="${/Int|Float|Decimal|Double/.test(types[i]) ? 'n' : ''}">${v == null ? '<span class="muted">null</span>' : esc(v)}</td>`; }).join('')}</tr>`).join('')}</tbody></table>` : '<div class="empty"><b>No rows</b>The query ran and returned nothing.</div>';
    res.dataset.ok = '1'; res.dataset.rows = all.length; $('#sqlCsv').disabled = !all.length;
  } catch (e) { res.innerHTML = `<div class="sqlerr" role="alert">${esc(e.message || e)}</div>`; meta.textContent = 'Error'; res.dataset.ok = '0'; }
}
function erDiagram() {
  const B = [['workers', 20, 20, ['worker_id PK', 'dept, title', 'manager_id', 'status']], ['hr_events', 250, 20, ['event_id PK', 'worker_id FK', 'event_type', 'received_at']], ['provisioning_ops', 480, 20, ['op_id PK', 'event_id FK', 'system_id FK', 'action, status', 'attempts']], ['approvals', 710, 20, ['approval_id PK', 'op_id FK', 'decision']], ['accounts', 250, 165, ['account_id PK', 'system_id FK', 'worker_id FK', 'status']], ['account_entitlements', 20, 165, ['account_id FK', 'ent_id FK', 'granted_via']], ['systems', 480, 165, ['system_id PK', 'protocol, mode']], ['entitlements', 710, 165, ['ent_id PK', 'system_id FK', 'sensitive']], ['birthright_rules', 710, 290, ['rule_id PK', 'dept, title', 'ent_id FK']], ['recon_findings', 250, 290, ['finding_id PK', 'account_id FK', 'kind, status']], ['audit_log', 480, 290, ['seq PK', 'prev_hash', 'hash']]];
  const box = ([n, x, y, f]) => `<g><rect x="${x}" y="${y}" width="190" height="${22 + f.length * 16}" rx="3"/><rect class="hd" x="${x}" y="${y}" width="190" height="20" rx="3"/><text class="ht" x="${x + 8}" y="${y + 14}">${n}</text>${f.map((t, i) => `<text x="${x + 8}" y="${y + 36 + i * 16}">${t}</text>`).join('')}</g>`;
  const ln = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}"/>`;
  return `<svg class="erd" viewBox="0 0 920 380" role="img" aria-label="Entity relationship diagram of the 11 tables">${ln(210, 40, 250, 40)}${ln(440, 40, 480, 40)}${ln(670, 40, 710, 40)}${ln(575, 125, 440, 195)}${ln(210, 60, 250, 200)}${ln(210, 200, 250, 200)}${ln(575, 125, 575, 165)}${ln(670, 200, 710, 200)}${ln(805, 255, 805, 290)}${ln(345, 245, 345, 290)}${ln(210, 220, 710, 220)}${box(B[0])}${B.slice(1).map(box).join('')}</svg>`;
}
VIEWS.data = () => page({
  crumbs: [['Data & SQL']], title: 'Data & SQL', tipKey: 'Data & SQL', desc: 'The same tables a data engineer would land in the warehouse, queried in your browser with DuckDB. Session tables include everything you did in this demo.',
  acts: `<a class="btn" href="data/provisioning_ops.csv" download>${ic('dl')}Sample CSV</a>`,
  body: `<div style="margin-bottom:16px">${panel('Schema', 'Schema', erDiagram())}</div>
  <section class="pn" aria-labelledby="sq-h"><div class="pn-h"><h2 id="sq-h">Query editor</h2>${ib('Query editor', 'Query editor')}<span class="dbstat" id="dbStat"><i></i>Idle</span></div>
  <div class="sqlwrap"><div class="tlist" id="tList" data-tip="Tables" tabindex="0" role="region" aria-label="Tables"><h3>Tables</h3><p class="mini" style="padding:0 14px">Loading…</p></div>
  <div><div class="presets" role="group" aria-label="Preset queries">${PRESETS.map(([n], i) => `<button type="button" class="preset${i === SQ.preset ? ' on' : ''}" data-pre="${i}">${esc(n)}</button>`).join('')}${ib('Preset queries', 'Preset queries')}</div>
  <div class="sqled"><label for="sqlTa" class="sr">SQL query</label><textarea id="sqlTa" spellcheck="false">${esc(SQ.text)}</textarea></div>
  <div class="sqlbar"><button class="btn pri" id="sqlRun" disabled>${ic('play')}Run <span style="font-weight:400">Ctrl+Enter</span></button><button class="btn" id="sqlCsv" disabled>${ic('dl')}Download result</button><span class="mini" id="sqlMeta"></span></div>
  <div id="sqlRes" tabindex="0" role="region" aria-label="Query result"></div></div></div></section>`
});
VIEWS['data:mount'] = () => {
  updDb(); $('#sqlRun').onclick = runSql; $('#sqlTa').onkeydown = e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runSql(); } };
  $$('[data-pre]').forEach(b => b.onclick = () => { SQ.preset = +b.dataset.pre; SQ.text = PRESETS[SQ.preset][1]; $('#sqlTa').value = SQ.text; $$('.preset').forEach(p => p.classList.toggle('on', p === b)); runSql(); });
  $('#sqlCsv').onclick = () => SQ.last && download('gantry_query.csv', toCSV(SQ.last.rows, SQ.last.cols));
  duckInit().then(runSql);
};

/* ---------- for managers ---------- */
VIEWS.managers = () => page({
  crumbs: [['For managers']], title: 'Gantry in plain English', tipKey: 'For managers',
  body: `<div class="mgr"><p class="lead">When someone joins, changes role or leaves, they need the right access to many systems, quickly, and they must lose it just as quickly. Gantry does that automatically, starting from one source: the HR system.</p>
  <div class="steps5"><div><b>HR records a change</b>A new hire, a move or a last day. That is the only manual step.</div><div><b>Rules decide access</b>Department and job title set what each person should have.</div><div><b>Sensitive items ask a person</b>Payments, customer data and admin rights wait for a named approver.</div><div><b>Every system is updated</b>Accounts are created, changed or closed in all 10 systems at once. Failures retry on their own.</div><div><b>Everything is checked and recorded</b>A nightly comparison finds anything that drifted, and every step goes into a log nobody can quietly edit.</div></div>
  <h2>Why it matters</h2><ul class="why"><li><b>Security.</b> Former employees and forgotten test accounts are a common way in for attackers. Here, a leaver is locked out in seconds and orphan accounts are found every night.</li><li><b>Productivity.</b> New people can work on day one instead of waiting days for tickets to travel between teams.</li><li><b>Fraud prevention.</b> When people move, old access is removed before new access is added, so nobody holds a risky combination, such as creating a claim and paying it.</li><li><b>Audit.</b> Every grant has a reason (a rule or an approval) and a tamper-evident record. Evidence for auditors is a query, not a project.</li></ul>
  <h2>How to read the main numbers</h2><div class="qa"><div><b>Time to provision</b>How long a new hire waits for access. The target is 15 minutes, and a manual process typically takes days.</div><div><b>Time to deprovision</b>How long a leaver could still sign in. Lower is safer.</div><div><b>Dead-letter queue</b>Changes that failed every automatic retry. A person needs to look at them. Zero is the goal.</div><div><b>Orphaned accounts</b>Accounts with no current owner. Each one is a risk until it is closed or explained.</div></div>
  <h2>Try it</h2><p><a class="btn pri" href="#/scenario/joiner">${ic('play')}Watch a new hire, start to finish</a> <a class="btn" href="#/events/new">Send your own HR event</a></p>
  <h2>What is real and what is simulated</h2><p>The company, the people and the data are synthetic. The engine is real: it runs in your browser, plans each change from the rules, respects approvals, retries with backoff, writes a SHA-256 hash-chained audit trail and stores everything in tables you can query with SQL. Calls to target systems are simulated, and so are their response times and errors. In production, the same design runs with connectors such as SCIM, LDAP, REST and SQL behind a message queue, with the tables landing in a warehouse.</p>
  <h2>About this project</h2><p>Built by Idan Azarya as a portfolio piece for data engineering roles in identity and access management (IAM/IGA): event-driven pipelines, data quality through reconciliation, operational KPIs and audit-grade data.</p></div>`
});
