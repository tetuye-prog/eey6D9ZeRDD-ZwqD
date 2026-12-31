// 毎晩の改善の動作確認(1/1): node tests/nightly-0101.test.js  (HIDE_A=1 でMy Mindを非表示 / NOW で日時固定)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Asia/Tokyo' });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  const NOW = process.env.NOW || '2027-01-14T20:30:00+09:00';
  await page.clock.install({ time: new Date(NOW) });
  await page.addInitScript(({ hideA, now }) => {
    if (localStorage.getItem('seeded')) return;
    localStorage.setItem('seeded', '1'); localStorage.setItem('yesno:mig-mymind-yesgood', '1');
    const good = { a: 'yes', b: 'no', c: 'yes', d: 'yes' }, bad = { a: 'no', b: 'yes', c: 'no', d: 'no' };
    const key = (c, m) => c === 'a' ? `yesno:${m}` : `yesno:${c}:${m}`;
    const base = new Date(now); const store = {};
    for (let k = 1; k <= 120; k++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - k);
      const ym = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      ['a', 'b', 'c', 'd'].forEach(c => {
        let isBad = (c === 'c' && d.getDay() === 3) || (c === 'b' && (d.getDay() === 3 || d.getDate() % 9 === 0)) || (c === 'a' && d.getDate() % 7 === 0);
        (store[key(c, ym)] = store[key(c, ym)] || {})[d.getDate()] = { a: isBad ? bad[c] : good[c], t: 1 };
      });
    }
    { const t = new Date(now); const ym = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0'); const td = { a: 'yes', b: 'no', c: 'no', d: 'yes' }; ['a','b','c','d'].forEach(c => { (store[key(c, ym)] = store[key(c, ym)] || {})[t.getDate()] = { a: td[c], t: 1 }; }); }
    Object.keys(store).forEach(k => localStorage.setItem(k, JSON.stringify(store[k])));
    if (hideA) localStorage.setItem('yesno:calendar-enabled', 'false');
  }, { hideA: !!process.env.HIDE_A, now: NOW });
  await page.goto('file://' + process.cwd() + '/index.html');
  await page.waitForTimeout(1500);
  const out = { banner: await page.locator('#startupErrorBanner').count() };
  const closeAll = () => page.evaluate(() => document.getElementById('modalOverlay').classList.remove('active'));
  const shot = (n, loc) => (loc || page).screenshot({ path: `docs/auto-screenshots/${n}${process.env.HIDE_A ? '-hideA' : ''}-390.png` });
  globalThis.T = { page, out, closeAll, shot, errs };
  const only = process.argv.slice(2);
  const fs = require('fs');
  for (const f of fs.readdirSync(__dirname).filter(f => /^nightly-0101-\d\.js$/.test(f)).sort()) {
    const n = f.match(/-(\d)\.js/)[1];
    if (only.length && !only.includes(n)) continue;
    try { await require('./' + f)(globalThis.T); } catch (e) { out['err' + n] = String(e).slice(0, 300); }
  }
  console.log(JSON.stringify(out, null, 1), errs);
  await b.close();
})();
