import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://127.0.0.1:8950/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
const logs = []; p.on('console', m => { if (['error', 'warn', 'warning'].includes(m.type())) logs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => logs.push('pageerror: ' + e.message));
await p.goto(BASE, { waitUntil: 'networkidle0' }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle0' });
for (const v of ['overview', 'scenario/joiner', 'events', 'events/new', 'queue', 'approvals', 'connectors', 'rules', 'recon', 'audit', 'managers', 'scenario/joiner/8', 'scenario/mover/7', 'scenario/leaver/7', 'event/HR-26001']) {
  await p.evaluate(v => location.hash = '#/' + v, v); await sleep(700);
  const h = await p.evaluate(() => document.querySelector('h1')?.textContent + ' | ' + document.querySelector('#main').innerText.length);
  console.log(v, '→', h);
}
console.log(logs.join('\n') || 'no console issues');
await b.close();
