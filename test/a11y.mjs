// axe-core scan of every view at desktop 1440 and phone 390
import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://127.0.0.1:8950/'; const sleep = ms => new Promise(r => setTimeout(r, ms));
const AXE = '/workspace/access_review/test/axe/node_modules/axe-core/axe.min.js';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
const out = []; let bad = 0;
const VIEWS = ['overview', 'scenario/joiner', 'scenario/joiner/6', 'scenario/mover/3', 'scenario/leaver/4', 'scenario/joiner/8', 'scenario/leaver/6', 'events', 'events/new/joiner', 'events/new/mover', 'event/HR-26001', 'queue', 'queue/dead_letter', 'approvals', 'connectors', 'rules', 'recon', 'audit', 'data', 'managers'];
for (const [w, h, mob] of [[1440, 900, 0], [390, 844, 1]]) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h, isMobile: !!mob, hasTouch: !!mob }); await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(BASE, { waitUntil: 'networkidle0' }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle0' });
  await p.addScriptTag({ path: AXE });
  for (const v of VIEWS) {
    await p.evaluate(v => location.hash = '#/' + v, v); await sleep(v.startsWith('scenario') ? 1600 : 700);
    if (v === 'data') await p.waitForFunction(() => ['0', '1'].includes(document.querySelector('#sqlRes')?.dataset.ok), { timeout: 90000 });
    if (v.startsWith('scenario') && !v.endsWith('/8') && !v.endsWith('/6')) await p.evaluate(() => document.querySelector('#scnPlay').click());
    const r = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'], resultTypes: ['violations'] })).violations.map(x => ({ id: x.id, impact: x.impact, n: x.nodes.length, ex: x.nodes.slice(0, 3).map(n => n.target.join(' ') + ' :: ' + (n.any[0]?.message || n.all[0]?.message || n.none[0]?.message || '').slice(0, 120)) })));
    out.push(`${w}px ${v}: ${r.length ? r.map(x => `${x.id}(${x.impact},${x.n}) ${x.ex.join(' | ')}`).join('\n    ') : 'clean'}`); bad += r.length;
  }
  await p.close();
}
console.log(out.join('\n')); console.log('TOTAL violation types:', bad); await b.close(); process.exit(bad ? 1 : 0);
