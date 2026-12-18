module.exports = async ({ page, out, shot, closeAll }) => {
  await page.locator('#monthBar').click();
  await page.waitForTimeout(500);
  out.statsOpen = await page.evaluate(() => document.getElementById('modalOverlay').classList.contains('active'));
  out.monthRatesInView = await page.evaluate(() => { const r = document.getElementById('monthRatesSection').getBoundingClientRect(); return r.top >= 0 && r.top < 500; });
  await page.screenshot({ path: 'docs/auto-screenshots/nightly1219-2-bar-tap-stats-390.png' });
  await closeAll();
};
