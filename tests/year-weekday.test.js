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
    let seed = 7; const r = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let m = 0; m < 12; m++) {
      const dim = new Date(2026, m + 1, 0).getDate(); const o = {};
      for (let d = 1; d <= dim; d++) { if (m === 11 && d > 8) break; if (r() < 0.12) continue; o[d] = r() < 0.65 ? 'no' : 'yes'; }
      localStorage.setItem(`yesno:b:2026-${String(m + 1).padStart(2, '0')}`, JSON.stringify(o));
    }
  });
  await page.goto('file://' + process.cwd() + '/index.html');
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.getElementById('pointsTotal').click());
  await page.waitForSelector('#yearHeatmapSection .hm-cell');
  await page.click('.hm-tab[data-hm-cal="b"]');
  await page.waitForTimeout(1200);
  const n = await page.locator('.hm-cell.good').count(), bad = await page.locator('.hm-cell.bad').count();
  const sum = await page.locator('.hm-summary').innerText();
  console.log('good', n, 'bad', bad, sum, 'errors', errs);
  const wd = await page.locator('#yearHeatmapSection .wd-row').count(), best = await page.locator('#yearHeatmapSection .wd-best').count();
  console.log('wd', wd, 'best', best);
  if (!n || !bad || wd !== 7 || best !== 1 || errs.length) process.exit(1);
  await page.locator('#yearHeatmapSection').scrollIntoViewIfNeeded();
  await page.locator("#yearHeatmapSection").screenshot({ path: 'docs/auto-screenshots/weekday-year-390.png' });
  await b.close();
})();
