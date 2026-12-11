const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.clock.install({ time: new Date('2026-12-12T09:00:00+09:00') });
  await page.addInitScript(() => {
    if (localStorage.getItem('seeded')) return;
    localStorage.setItem('seeded', '1');
    // Calendar(a): 11月に12日連続(自己ベスト)→12月は1〜11日(今日12日は未確定)
    const nov = {}; for (let d = 1; d <= 30; d++) nov[d] = d <= 12 ? 'no' : (d === 13 ? 'yes' : 'no');
    localStorage.setItem('yesno:2026-11', JSON.stringify(nov));
    const dec = {}; for (let d = 1; d <= 11; d++) dec[d] = 'no';
    localStorage.setItem('yesno:2026-12', JSON.stringify(dec));
  });
  await page.goto('file://' + process.cwd() + '/index.html');
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.getElementById('pointsTotal').click());
  await page.waitForSelector('#streakRecordsSection .sr-row');
  const rows = await page.locator('#streakRecordsSection .sr-row').count();
  const first = await page.locator('#streakRecordsSection .sr-row').first().innerText();
  console.log(rows, JSON.stringify(first), errs);
  // 11/14〜12/11 = 28日連続、自己ベスト17
  if (rows !== 4 || !/28日連続/.test(first) || !/自己ベスト更新中/.test(first) || errs.length) process.exit(1);
  await page.locator('#streakRecordsSection').scrollIntoViewIfNeeded();
  await page.locator('#streakRecordsSection').screenshot({ path: 'docs/auto-screenshots/streak-records-390.png' });
  await b.close();
})();
