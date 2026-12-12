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
