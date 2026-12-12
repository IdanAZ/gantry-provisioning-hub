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
