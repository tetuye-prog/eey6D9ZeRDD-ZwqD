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
    localStorage.setItem('yesno:tags:a:2026-12-2', JSON.stringify(['happy'])); localStorage.setItem('yesno:tags:a:2026-12-3', JSON.stringify(['sad'])); localStorage.setItem('yesno:tags:a:2026-12-4', JSON.stringify(['happy'])); localStorage.setItem('yesno:2026-12', JSON.stringify({2:'yes',3:'yes',4:'yes',5:'yes',6:'yes'}));
    localStorage.setItem('yesno:d:2026-11', JSON.stringify({ 29: 'yes', 30: 'yes' }));
  });
  await page.goto('file://' + process.cwd() + '/index.html');
  await page.waitForTimeout(1500);
  await page.click('text=Close', { timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(300);
  const calA = await page.locator('.alcohol-week-total').allInnerTexts(); console.log('calendar a', calA);
  if (!calA.includes('😊2')) process.exit(1);
  for (let i = 0; i < 3; i++) { await page.evaluate(() => changeCalendar(1)); await page.waitForTimeout(500); }
  await page.waitForTimeout(500);
  const t = await page.locator('.alcohol-week-total').allInnerTexts();
  console.log(t, errs);
  if (!t.some(x => x === '🌿3') || t.length !== 2 || errs.length) process.exit(1);
  await page.screenshot({ path: 'docs/auto-screenshots/new-growth-390.png' });
  await b.close();
})();
