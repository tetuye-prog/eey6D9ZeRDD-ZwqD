module.exports = async ({ page, out }) => {
  await page.evaluate(() => { const k = 'yesno:b:2026-12'; const o = JSON.parse(localStorage.getItem(k)); delete o[19]; localStorage.setItem(k, JSON.stringify(o)); setCalendarEnabled(false); location.reload(); });
  await page.waitForTimeout(1800);
  out.hiddenActive = await page.evaluate(() => [activeCal, ALL_CALS.join('')]);
  out.hiddenMissed = await page.locator('#daysGrid .missed-day').evaluateAll(l => l.map(e => e.dataset.day).join(','));
  out.banner2 = await page.locator('#startupErrorBanner').count();
};
