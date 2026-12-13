// 2回目(12/13 0703)の動作確認: node tests/nightly-1213b.test.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.clock.install({ time: new Date('2026-12-13T09:00:00+09:00') });
  await page.addInitScript(() => {
    if (localStorage.getItem('seeded')) return;
    localStorage.setItem('seeded', '1');
    const good = { a: 'no', b: 'no', c: 'yes', d: 'yes' }, bad = { a: 'yes', b: 'yes', c: 'no', d: 'no' };
    const key = (c, m) => c === 'a' ? `yesno:${m}` : `yesno:${c}:${m}`;
    ['a','b','c','d'].forEach(c => {
      const o = {};
      // 12/1〜12/12: Bは12/6から連続できた、他は4の倍数が崩れ
      for (let d = 1; d <= 12; d++) o[d] = { a: (c === 'b' ? d <= 5 && d % 4 === 0 : d % 4 === 0) ? bad[c] : good[c], t: 1 };
      localStorage.setItem(key(c, '2026-12'), JSON.stringify(o));
      const n = {}; for (let d = 1; d <= 30; d++) n[d] = { a: d % 3 === 0 ? bad[c] : good[c], t: 1 };
      localStorage.setItem(key(c, '2026-11'), JSON.stringify(n));
    });
  });
  await page.goto('file://' + process.cwd() + '/index.html');
  await page.waitForTimeout(1500);
  const out = { banner: await page.locator('#startupErrorBanner').count() };
  const closeAll = () => page.evaluate(() => document.getElementById('modalOverlay').classList.remove('active'));
  const shot = (n, loc) => (loc || page).screenshot({ path: `docs/auto-screenshots/${n}-390.png` });
  await closeAll();
  // ① 曜日見出し
  out.wdToday = await page.locator('.weekdays div.wd-today').innerText();
  await shot('nightly1213b-1-weekday-header');
  // ② 連続日数タップ
  await page.locator('.streak-jump').nth(2).click(); await page.waitForTimeout(300);
  out.activeAfterStreakTap = await page.evaluate(() => activeCal);
  await page.locator('.streak-jump').first().click(); await page.waitForTimeout(300);
  // ③ 設定
  out.opt = await page.evaluate(() => { showSettings(); return !!document.getElementById('optYesterdayToggle'); });
  await page.locator('#optYesterdayToggle').scrollIntoViewIfNeeded();
  await shot('nightly1213b-3-settings', page.locator('#modalBody'));
  await page.evaluate(() => document.getElementById('optYesterdayToggle').click());
  out.yesterdayStored = await page.evaluate(() => localStorage.getItem('yesno:opt-yesterday'));
  out.syncExcluded = await page.evaluate(() => !('yesno:opt-yesterday' in collectAllSyncableData()));
  await closeAll();
  await page.evaluate(() => showMoodSplash(() => {}));
  out.recapWhenOff = await page.locator('.yr-box').count();
  await page.evaluate(() => localStorage.setItem('yesno:opt-yesterday', '1'));
  await closeAll();
  await page.evaluate(() => showMoodSplash(() => {}));
  out.recapWhenOn = await page.locator('.yr-box').count();
  await closeAll();
  // 今日の4つを確定(Bは連続あり)して ④⑥
  await page.evaluate(() => { ['a','b','c','d'].forEach(c => { getMonthData(c, 2026, 11)[13] = { a: ({a:'no',b:'no',c:'yes',d:'yes'})[c], t: 1 }; }); });
  out.streakB = await page.evaluate(() => computeCurrentStreakFor('b'));
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 13));
  out.streakBox = (await page.locator('.streak-progress').innerText().catch(() => 'NONE')).replace(/\n/g, ' | ');
  out.milestoneBanner = await page.locator('.perfect-milestone').allInnerTexts();
  await shot('nightly1213b-4-summary-streak', page.locator('#modalBody'));
  await closeAll();
  // ⑥ Aを7日連続に: 12/7〜12/13 を全部できた(12/8は4の倍数なので直す)
  await page.evaluate(() => { for (let d = 1; d <= 13; d++) getMonthData('c', 2026, 11)[d] = { a: d === 6 ? 'no' : 'yes', t: 1 }; });
  out.streakC = await page.evaluate(() => computeCurrentStreakFor('c'));
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 13));
  await page.waitForTimeout(300);
  out.milestone = await page.locator('.perfect-milestone').allInnerTexts();
  out.confetti = await page.locator('.coin-burst .coin-particle').count();
  await shot('nightly1213b-6-milestone', page.locator('#modalBody'));
  await closeAll();
  // ⑤ 積み重ね
  await page.evaluate(() => showUnifiedStatsPopup());
  out.lifetime = (await page.locator('#lifetimeSection').innerText()).replace(/\n/g, ' | ');
  await page.locator('#lifetimeSection').scrollIntoViewIfNeeded();
  await shot('nightly1213b-5-lifetime', page.locator('#lifetimeSection'));
  await closeAll();
  // ⑦ 夕方のひとこと: 今日を未確定に戻して18時に
  await page.evaluate(() => { ['a','b','c','d'].forEach(c => { delete getMonthData(c, 2026, 11)[13]; }); });
  await page.clock.setSystemTime(new Date('2026-12-13T18:30:00Z'));
  await page.evaluate(() => updateCrossCalendarSummary());
  out.dbg = await page.evaluate(() => [new Date().getHours(), eveningHintHtml()]);
  out.evening = await page.locator('.evening-hint').innerText().catch(() => 'NONE');
  await shot('nightly1213b-7-evening-hint');
  await page.clock.setSystemTime(new Date('2026-12-13T09:30:00Z'));
  await page.evaluate(() => updateCrossCalendarSummary());
  out.morningNoHint = await page.locator('.evening-hint').count();
  console.log(JSON.stringify(out, null, 1), errs);
  await b.close();
})();
