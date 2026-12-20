// 毎晩の改善の動作確認: node tests/nightly-1221.test.js [分野番号...]
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Asia/Tokyo' });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.clock.install({ time: new Date(process.env.NOW || '2026-12-21T08:30:00+09:00') }); // 月曜・朝
  await page.addInitScript(() => {
    if (localStorage.getItem('seeded')) return;
    localStorage.setItem('seeded', '1');
    const good = { a: 'no', b: 'no', c: 'yes', d: 'yes' }, bad = { a: 'yes', b: 'yes', c: 'no', d: 'no' };
    const key = (c, m) => c === 'a' ? `yesno:${m}` : `yesno:${c}:${m}`;
    ['a','b','c','d'].forEach(c => {
      const o = {};
      for (let d = 1; d <= 14; d++) o[d] = { a: (d % 4 === 0 || (d === 13 && c === 'b') || (c === 'c' && d % 2 === 0)) ? bad[c] : good[c], t: 1 };
      o[15] = { a: good[c], t: 1 }; o[16] = { a: good[c], t: 1 }; o[17] = { a: good[c], t: 1 }; o[18] = { a: good[c], t: 1 }; o[19] = { a: good[c], t: 1 }; o[20] = { a: c === 'c' ? bad[c] : good[c], t: 1 };
      localStorage.setItem(key(c, '2026-12'), JSON.stringify(o));
      const n = {};
      for (let d = 1; d <= 30; d++) n[d] = { a: d % 3 === 0 ? bad[c] : good[c], t: 1 };
      localStorage.setItem(key(c, '2026-11'), JSON.stringify(n));
      const k = {};
      for (let d = 1; d <= 31; d++) k[d] = { a: d % 5 === 0 ? bad[c] : good[c], t: 1 };
      localStorage.setItem(key(c, '2026-10'), JSON.stringify(k));
    });
    localStorage.setItem('yesno:memo:c:2026-12', JSON.stringify({ 17: { predicted: { text: '', updatedAt: 0 }, confirmed: { text: '夕方に20分歩けて気分が軽くなった', updatedAt: 1 } } }));
    localStorage.setItem('yesno:opt-morning-splash', '0');
  });
  await page.goto('file://' + process.cwd() + '/index.html');
  await page.waitForTimeout(1500);
  const out = { banner: await page.locator('#startupErrorBanner').count() };
  const closeAll = () => page.evaluate(() => document.getElementById('modalOverlay').classList.remove('active'));
  const shot = (n, loc) => (loc || page).screenshot({ path: `docs/auto-screenshots/${n}-390.png` });
  globalThis.T = { page, out, closeAll, shot, errs };
  const only = process.argv.slice(2);
  const fs = require('fs');
  for (const f of fs.readdirSync(__dirname).filter(f => /^nightly-1221-\d\.js$/.test(f)).sort()) {
    const n = f.match(/-(\d)\.js/)[1];
    if (only.length && !only.includes(n)) continue;
    try { await require('./' + f)(globalThis.T); } catch (e) { out['err' + n] = String(e).slice(0, 300); }
  }
  console.log(JSON.stringify(out, null, 1), errs);
  await b.close();
})();
