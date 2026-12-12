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
