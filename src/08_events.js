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
