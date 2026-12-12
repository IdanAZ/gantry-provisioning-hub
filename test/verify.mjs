// End-to-end verification for Gantry (Provisioning Hub demo).
import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://127.0.0.1:8950/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0; const out = [];
const ok = (c, m) => { if (c) { pass++; out.push('PASS ' + m); } else { fail++; out.push('FAIL ' + m); } };
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
const errs = []; p.on('console', m => { if (['error', 'warn', 'warning'].includes(m.type())) errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('pageerror: ' + e.message));
p.on('requestfailed', r => { if (!r.url().includes('jsdelivr')) errs.push('requestfailed: ' + r.url()); });
p.on('dialog', d => d.accept('Approved service account, review in 90 days'));
const go = async (h, w = 600) => { await p.evaluate(h => location.hash = h, h); await sleep(w); };
const ev = (f, ...a) => p.evaluate(f, ...a);
await p.goto(BASE, { waitUntil: 'networkidle0' }); await ev(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle0' }); await sleep(500);

// 1. every view renders, tooltips everywhere
const VIEWS = ['overview', 'scenario/joiner', 'events', 'events/new/joiner', 'events/new/mover', 'events/new/leaver', 'event/HR-26001', 'queue', 'queue/dead_letter', 'approvals', 'connectors', 'rules', 'recon', 'audit', 'managers'];
for (const v of VIEWS) {
  await go('#/' + v, 700);
  const r = await ev(() => { const m = document.querySelector('#main'); const tips = [...m.querySelectorAll('[data-tip]')]; return { h1: m.querySelector('h1')?.textContent.trim(), tips: tips.length, untipped: tips.filter(t => !t.dataset.tipd).map(t => t.dataset.tip), kpiNoTip: [...m.querySelectorAll('.kpi,.fkpi')].filter(k => !k.dataset.tipd).length, panelNoTip: [...m.querySelectorAll('.pn-h')].filter(h => !h.querySelector('.ib[data-tipd]')).map(h => h.textContent.trim().slice(0, 30)), len: m.innerText.length }; });
  ok(r.h1 && r.len > 300, `view ${v} renders ("${r.h1}")`);
  ok(r.tips > 0 && !r.untipped.length && !r.kpiNoTip && !r.panelNoTip.length, `view ${v}: ${r.tips} tooltips, all KPIs and panels explained ${r.untipped.join(',')} ${r.panelNoTip.join('|')}`);
}
// 2. hover shows tooltip
await go('#/overview', 800);
const k = await p.$('.kpi'); const bb = await k.boundingBox(); await p.mouse.move(bb.x + 20, bb.y + 20); await sleep(500);
const tip = await ev(() => { const g = document.getElementById('gtip'); return !g.hidden && g.textContent; });
ok(tip && tip.includes('median'), 'hovering a KPI shows its explanation');
await p.mouse.move(5, 880); await sleep(400);
await p.focus('.pn-h .ib'); await sleep(200); ok(await ev(() => !document.getElementById('gtip').hidden), 'keyboard focus on an info button shows the tooltip');

// 3. guided scenario: autoplay, then finale for each kind
await go('#/scenario/joiner', 300); const s0 = await ev(() => document.querySelector('#scnSteps .cur')?.dataset.i);
await sleep(7600); const s1 = await ev(() => document.querySelector('#scnSteps .cur')?.dataset.i);
ok(s0 === '0' && s1 === '1', 'scenario plays by itself (step 1 → step 2)');
await p.click('#scnPlay'); await sleep(300); const paused = await ev(() => document.querySelector('#scnStage').classList.contains('scn-paused')); await sleep(7500);
ok(paused && await ev(() => document.querySelector('#scnSteps .cur')?.dataset.i) === '1', 'pause holds the current step');
for (const kind of ['joiner', 'mover', 'leaver']) {
  await go('#/scenario/' + kind, 400);
  const n = await ev(() => document.querySelectorAll('#scnSteps button').length);
  for (let i = 0; i < n - 1; i++) { await p.click('#scnNext'); await sleep(250); }
  await sleep(1500);
  const f = await ev(() => { const fe = document.querySelector('#finale'); if (!fe) return null; return { h: fe.querySelector('h2').textContent, kpis: [...fe.querySelectorAll('.fkpi')].map(x => x.querySelector('.v').textContent), rows: fe.querySelectorAll('.fin-res tbody tr').length, recap: fe.querySelectorAll('.fin-recap li').length, cmp: fe.querySelectorAll('.fcmp li').length, ctas: [...fe.querySelectorAll('.fin-cta .btn')].map(x => x.textContent.trim()), ev: document.querySelector('#finEv')?.textContent, aud: document.querySelector('#finAud')?.getAttribute('href') }; });
  ok(f && f.kpis.length === 6 && f.rows >= 4 && f.recap >= 5 && f.cmp === 6, `${kind}: outcome screen with 6 KPIs, ${f?.rows} per-system rows, recap and before/after`);
  ok(f && /^HR-S\d+/.test(f.ev) && f.aud === '#/audit/' + f.ev, `${kind}: outcome links to event ${f?.ev} and its audit trail`);
  ok(f && f.ctas.some(c => c.includes('Replay')) && f.ctas.some(c => c.includes('Try it yourself')) && f.ctas.some(c => c.includes('Next')), `${kind}: replay / next / try-it-yourself buttons`);
  ok(f && !f.kpis.some(v => /NaN|undefined/.test(v)), `${kind}: KPI values are clean (${f?.kpis.join(' | ')})`);
  await go('#/audit/' + f.ev, 700); const na = await ev(() => document.querySelectorAll('#main tbody tr').length);
  ok(na >= 5, `${kind}: ${na} audit records written for the run`);
  await go('#/event/' + f.ev, 700); const es = await ev(() => document.querySelector('h1').textContent);
  ok(es.includes(kind === 'joiner' ? 'Maya Levin' : kind === 'mover' ? 'Daniel Ortiz' : 'Ruth Navon'), `${kind}: event page opens (${es.trim()})`);
}
const st = await ev(() => ({ ruth: D.w.W19002.status, ruthOn: D.accounts.filter(a => a.worker_id === 'W19002' && a.status === 'enabled').map(a => a.system_id), orphan: D.accounts.find(a => a.username === 'rnavon_test').status, rc: D.recon.find(f => f.finding_id === 'RC-5001').status, dan: D.w.W19001.dept, danClm: (D.entsBy[D.accBy['W19001|CLM']?.account_id] || []).length, danErp: D.accBy['W19001|ERP']?.status, maya: D.workers.filter(w => w.first_name === 'Maya' && w.last_name === 'Levin').length }));
ok(st.ruth === 'terminated' && st.orphan === 'disabled' && st.rc === 'resolved' && st.ruthOn.every(s => ['PAS', 'BDG'].includes(s)), `leaver changed the data: Ruth terminated, orphan disabled, RC-5001 resolved, only ticket systems pending (${st.ruthOn})`);
ok(st.dan === 'Finance' && st.danClm === 0 && st.danErp === 'enabled', 'mover changed the data: Daniel in Finance, no Claims access, ERP account');
ok(st.maya === 1, 'joiner created Maya Levin in the workforce');
// recap jump
await go('#/scenario/mover', 300); const n2 = await ev(() => document.querySelectorAll('#scnSteps button').length); await go('#/scenario/mover/' + n2, 1200);
await p.click('.fin-recap [data-jump="2"]'); await sleep(400); ok(await ev(() => document.querySelector('#scnSteps .cur')?.dataset.i) === '2', 'recap timeline jumps back to a step');

// 4. simulate a joiner through the live engine (with a paused connector)
await go('#/connectors', 700); await p.click('[data-pause="CLM"]'); await sleep(300);
ok(await ev(() => L.paused.CLM === true), 'ClaimsCore connector paused');
await go('#/events/new/joiner', 700);
await ev(() => { const d = document.querySelector('#nfDept'); d.value = 'Claims'; d.dispatchEvent(new Event('change')); }); await sleep(300);
await ev(() => { const t = document.querySelector('#nfTitle'); t.value = 'Claims Analyst'; t.dispatchEvent(new Event('change')); }); await sleep(200);
const prev = await ev(() => document.querySelector('#nfPrev').innerText); ok(prev.includes('Claims adjuster'), 'preview shows the birthright access before sending');
await p.click('#nfGo'); await sleep(4500);
const sim = await ev(() => { const id = location.hash.split('/')[2]; const ops = D.opsBy[id] || []; return { id, n: ops.length, clm: ops.filter(o => o.system_id === 'CLM').map(o => o.status), done: ops.filter(o => o.status === 'succeeded').length }; });
ok(sim.n >= 5 && sim.done >= 2 && sim.clm.every(s => s === 'queued'), `simulated joiner ${sim.id}: ${sim.done}/${sim.n} done, ClaimsCore ops wait while paused`);
await go('#/connectors', 500); await p.click('[data-pause="CLM"]'); await sleep(200);
await go('#/event/' + sim.id, 500); await sleep(12000);
const sim2 = await ev(id => ({ st: D.ev[id].status, ops: (D.opsBy[id] || []).map(o => o.status), acc: D.accounts.filter(a => a.worker_id === D.ev[id].worker_id && a.status === 'enabled').length }), sim.id);
ok(sim2.ops.filter(s => s === 'succeeded').length >= sim2.ops.length - 1 && sim2.acc >= 4, `after resume the event completes: ${sim2.st}, ${sim2.acc} accounts (${sim2.ops.join(',')})`);
await sleep(6000); ok(await ev(id => D.ev[id].status, sim.id) === 'completed', 'simulated joiner reaches Completed, ticket closed by ServiceDesk');
ok(await ev(id => document.querySelector('#main').innerText.includes('Done.'), sim.id), 'event page shows the outcome summary');

// 5. approvals
await go('#/approvals', 700); const pend0 = await ev(() => D.approvals.filter(a => a.decision === 'pending').length);
const apId = await ev(() => document.querySelector('[data-apr][data-d=approved]').dataset.apr); await p.click(`[data-apr="${apId}"][data-d=approved]`); await p.waitForFunction(id => { const a = D.approvals.find(x => x.approval_id === id); return D.op[a.op_id].status === 'succeeded'; }, { timeout: 30000 }, apId).catch(() => {});
const ap = await ev(id => { const a = D.approvals.find(x => x.approval_id === id); return { d: a.decision, op: D.op[a.op_id].status, pend: D.approvals.filter(a => a.decision === 'pending').length }; }, apId);
ok(ap.d === 'approved' && ap.op === 'succeeded' && ap.pend === pend0 - 1, `approving ${apId} releases its operation (${ap.op})`);
await p.click('[data-apr][data-d=rejected]'); await sleep(300);
ok(await ev(() => D.approvals.filter(a => a.decision === 'rejected').some(a => D.op[a.op_id].status === 'cancelled')), 'rejecting cancels the operation');

// 6. dead-letter replay
await go('#/queue/dead_letter', 700); const dl0 = await ev(() => D.ops.filter(o => o.status === 'dead_letter').length);
const rid = await ev(() => document.querySelector('[data-replay]').dataset.replay); await p.click(`[data-replay="${rid}"]`); await sleep(12000);
ok(await ev(id => D.op[id].status, rid) === 'succeeded' && await ev(() => D.ops.filter(o => o.status === 'dead_letter').length) === dl0 - 1, `replayed ${rid} from the dead-letter queue and it succeeded`);
await go('#/queue/all', 600); const row = await p.$('#main tr[data-op]'); await row.click(); await sleep(400);
const dr = await ev(() => { const d = document.querySelector('#drawer'); return !d.hidden && d.querySelector('pre.code')?.textContent.length > 20; }); ok(dr, 'operation drawer shows the request sent to the target');
await p.keyboard.press('Escape'); await sleep(200); ok(await ev(() => document.querySelector('#drawer').hidden), 'Escape closes the drawer');

// 7. reconciliation
await go('#/recon', 700); const fid = await ev(() => document.querySelector('[data-fix]').dataset.fix); await p.click(`[data-fix="${fid}"]`); await sleep(9000);
ok(await ev(id => D.recon.find(f => f.finding_id === id).status, fid) === 'resolved', `reconciliation fix for ${fid} ran and resolved it`);
await go('#/recon', 500); await p.click('[data-acc]'); await sleep(400); ok(await ev(() => D.recon.some(f => f.status === 'accepted')), 'accepting a finding as an exception records it');
await p.click('#rcRun'); await sleep(3600); ok(await ev(() => !!L.recRun && D.audit.some(a => a.action === 'recon.run')), 'run reconciliation completes and is audited');

// 8. audit chain
await go('#/audit', 600); await p.click('#auVerify'); await p.waitForFunction(() => /Chain (intact|broken)/.test(document.querySelector('#auRes').innerText), { timeout: 30000 });
const chain = await ev(() => document.querySelector('#auRes').innerText); ok(chain.includes('Chain intact'), 'audit hash chain verifies: ' + chain.split('.')[1]);
await ev(() => { D.audit[100].detail = 'tampered'; AF.chain = null; }); await p.click('#auVerify'); await p.waitForFunction(() => /broken/.test(document.querySelector('#auRes').innerText), { timeout: 30000 });
ok((await ev(() => document.querySelector('#auRes').innerText)).includes('record 101'), 'tampering with a record is detected at the right place');
await ev(() => { D.audit[100].detail = rows('audit_log')[100].detail; AF.chain = null; });

// 9. persistence
await p.reload({ waitUntil: 'networkidle0' }); await sleep(800);
ok(await ev(() => D.events.filter(e => e.event_id.startsWith('HR-S')).length >= 4 && D.w.W19002.status === 'terminated'), 'session changes survive a reload');

// 10. SQL
await go('#/data', 500); await p.waitForFunction(() => document.querySelector('#sqlRes')?.dataset.ok !== undefined, { timeout: 90000 });
for (let i = 0; i < 8; i++) {
  await p.click(`[data-pre="${i}"]`); await sleep(300); await p.waitForFunction(() => ['0', '1'].includes(document.querySelector('#sqlRes').dataset.ok), { timeout: 30000 });
  const r = await ev(() => ({ ok: document.querySelector('#sqlRes').dataset.ok, n: +document.querySelector('#sqlRes').dataset.rows, err: document.querySelector('.sqlerr')?.textContent, name: document.querySelector('.preset.on')?.textContent }));
  ok(r.ok === '1' && r.n > 0, `SQL preset "${r.name}": ${r.n} rows ${r.err || ''}`);
}
const chk = await ev(() => document.querySelector('#sqlRes').innerText); ok(/\b0\s*$/.test(chk.trim()), 'SQL audit chain check: 0 broken links');
await ev(() => { document.querySelector('#sqlTa').value = "SELECT count(*) AS n FROM hr_events WHERE event_id LIKE 'HR-S%'"; }); await p.click('#sqlRun'); await sleep(1500);
ok(+(await ev(() => document.querySelector('#sqlRes td')?.textContent)) >= 4, 'SQL sees this session\u2019s events (live tables)');
await ev(() => { document.querySelector('#sqlTa').value = 'SELECT nope FROM nowhere'; }); await p.click('#sqlRun'); await sleep(1200);
ok(await ev(() => !!document.querySelector('.sqlerr')), 'SQL errors are shown inline');

// 11. phone layout
const m = await b.newPage(); await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
m.on('pageerror', e => errs.push('pageerror(m): ' + e.message));
await m.goto(BASE, { waitUntil: 'networkidle0' }); await sleep(500);
for (const v of ['overview', 'scenario/joiner/6', 'scenario/leaver/6', 'events', 'event/HR-26001', 'queue', 'approvals', 'connectors', 'rules', 'recon', 'audit', 'managers', 'events/new']) {
  await m.evaluate(h => location.hash = h, '#/' + v); await sleep(700);
  const w = await m.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)); ok(w <= 391, `phone ${v}: no sideways scroll (${w}px)`);
}
await m.tap('#menuBtn'); await sleep(400); ok(await m.evaluate(() => document.body.classList.contains('navopen') && getComputedStyle(document.querySelector('#side')).transform === 'none'), 'phone menu opens');
await m.tap('#side a[data-r=queue]'); await sleep(500); ok(await m.evaluate(() => !document.body.classList.contains('navopen') && location.hash === '#/queue'), 'phone menu navigates and closes');

ok(!errs.length, 'no console errors, warnings or failed requests' + (errs.length ? ': ' + errs.slice(0, 5).join(' | ') : ''));
console.log(out.join('\n')); console.log(`\n${pass} PASS, ${fail} FAIL`);
await b.close(); process.exit(fail ? 1 : 0);
