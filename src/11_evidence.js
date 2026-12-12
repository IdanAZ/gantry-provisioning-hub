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
