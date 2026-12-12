const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.clock.install({ time: new Date('2026-12-13T09:00:00+09:00') });
  await page.addInitScript(() => {
    if (localStorage.getItem('seeded')) return;
    localStorage.setItem('seeded', '1');
    window.__vib = [];
    navigator.vibrate = (p) => { window.__vib.push(p); return true; };
    const good = { a: 'no', b: 'no', c: 'yes', d: 'yes' }, bad = { a: 'yes', b: 'yes', c: 'no', d: 'no' };
    const key = (c) => c === 'a' ? 'yesno:2026-12' : `yesno:${c}:2026-12`;
    const nov = (c) => c === 'a' ? 'yesno:2026-11' : `yesno:${c}:2026-11`;
    ['a','b','c','d'].forEach(c => {
      const o = {};
      for (let d = 1; d <= 12; d++) o[d] = { a: (d % 4 === 0 || (d === 12 && c === 'b')) ? bad[c] : good[c], t: 1 };
      localStorage.setItem(key(c), JSON.stringify(o));
      const n = {};
      for (let d = 1; d <= 30; d++) n[d] = { a: d % 3 === 0 ? bad[c] : good[c], t: 1 };
      localStorage.setItem(nov(c), JSON.stringify(n));
    });
  });
  await page.goto('file://' + process.cwd() + '/index.html');
  await page.waitForTimeout(1500);
  const banner = await page.locator('#startupErrorBanner').count();
  const shot = async (n, loc) => (loc || page).screenshot({ path: `docs/auto-screenshots/${n}-390.png` });
  const out = {};
  // 朝の画面(昨日のふりかえり)
  out.morning = await page.locator('.yr-box').innerText().catch(() => 'NONE');
  await shot('nightly-morning');
  // 画面(ホームのカレンダー)
  await page.evaluate(() => document.querySelector('[data-action="continue"]')?.click());
  await page.waitForTimeout(300);
  await page.evaluate(() => document.getElementById('modalOverlay')?.classList.remove('active'));
  out.sparks = await page.locator('.perfect-spark').count();
  await shot('nightly-calendar');
  // 統計
  await page.evaluate(() => document.getElementById('pointsTotal').click());
  await page.waitForSelector('#monthRatesSection .wd-row');
  out.rates = (await page.locator('#monthRatesSection').innerText()).replace(/\n/g, ' | ');
  await page.locator('#monthRatesSection').screenshot({ path: 'docs/auto-screenshots/nightly-month-rates-390.png' });
  // 設定
  await page.evaluate(() => { document.getElementById('modalOverlay').classList.remove('active'); });
  const hasOpt = await page.evaluate(() => { showSettings(); return !!document.getElementById('optHapticsToggle') && !!document.getElementById('optMorningToggle'); });
  out.settings = hasOpt;
  await page.locator('#optHapticsToggle').scrollIntoViewIfNeeded();
  await page.locator('#modalBody').screenshot({ path: 'docs/auto-screenshots/nightly-settings-390.png' });
  await page.evaluate(() => { document.getElementById('optMorningToggle').click(); });
  out.morningOptStored = await page.evaluate(() => localStorage.getItem('yesno:opt-morning-splash'));
  out.syncExcluded = await page.evaluate(() => !('yesno:opt-morning-splash' in collectAllSyncableData()) && !('yesno:opt-haptics' in collectAllSyncableData()));
  await page.evaluate(() => { document.getElementById('optMorningToggle').click(); });
  // お祝い(今日のまとめ) と 振動
  await page.evaluate(() => { document.getElementById('modalOverlay').classList.remove('active'); showDailySummaryPopup(2026, 11, 12 - 0 === 12 ? 11 : 11); });
  out.banner = await page.locator('.perfect-banner').innerText().catch(() => 'NONE');
  await shot('nightly-celebration', page.locator('#modalBody'));
  out.vibCalls = await page.evaluate(() => { vibrateLight(30); return window.__vib.length; });
  console.log(JSON.stringify(out, null, 1), errs, 'banner', banner);
  if (errs.length || banner || !out.sparks || out.morning === 'NONE' || !out.settings || !out.syncExcluded || out.banner === 'NONE') process.exit(1);
  await b.close();
})();
