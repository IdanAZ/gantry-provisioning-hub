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
