const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.clock.install({ time: new Date('2026-12-10T09:00:00+09:00') });
  await page.addInitScript(() => {
    if (localStorage.getItem('seeded')) return;
    localStorage.setItem('seeded', '1');
    const o = {}; for (let d = 1; d <= 9; d++) o[d] = 'yes'; o[1] = 'no';
    localStorage.setItem('yesno:d:2026-12', JSON.stringify(o));
    localStorage.setItem('yesno:d:2026-11', JSON.stringify({ 29: 'yes', 30: 'yes' }));
  });
  await page.goto('file://' + process.cwd() + '/index.html');
  await page.waitForTimeout(1500);
  await page.click('text=Close', { timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(300);
  for (let i = 0; i < 3; i++) { await page.evaluate(() => changeCalendar(1)); await page.waitForTimeout(500); }
  await page.waitForTimeout(500);
  const t = await page.locator('.alcohol-week-total').allInnerTexts();
  console.log(t, errs);
  if (!t.some(x => x.includes('🌿')) || errs.length) process.exit(1);
  await page.screenshot({ path: 'docs/auto-screenshots/new-growth-390.png' });
  await b.close();
})();
