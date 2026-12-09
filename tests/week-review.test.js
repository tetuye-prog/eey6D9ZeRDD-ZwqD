const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.clock.install({ time: new Date('2026-12-09T09:00:00+09:00') });
  await page.addInitScript(() => {
    if (localStorage.getItem('seeded')) return;
    localStorage.setItem('seeded', '1');
    const o = { 1:'no',2:'yes',3:'no',4:'no',7:'no',8:'yes',9:'no' };
    ['a','b','c','d'].forEach(c => localStorage.setItem((c==='a'?'yesno:2026-12':`yesno:${c}:2026-12`), JSON.stringify(o)));
  });
  await page.goto('file://' + process.cwd() + '/index.html');
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.getElementById('pointsTotal').click());
  await page.waitForSelector('#weekReviewSection .wk-row');
  const rows = await page.locator('.wk-row').count();
  const dots = await page.locator('.wk-dot').count();
  const txt = await page.locator('#weekReviewSection').innerText();
  console.log(rows, dots, txt.replace(/\n/g,' | '), errs);
  if (rows !== 4 || dots !== 28 || errs.length) process.exit(1);
  await page.locator('#weekReviewSection').screenshot({ path: 'docs/auto-screenshots/week-review-390.png' });
  await b.close();
})();
