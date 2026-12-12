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
