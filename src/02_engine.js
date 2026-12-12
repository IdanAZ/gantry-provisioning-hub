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
