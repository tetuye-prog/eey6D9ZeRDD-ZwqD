module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showBadges());
  await page.waitForTimeout(400);
  out.items = await page.locator('.year-highlight .yh-item').allTextContents();
  out.closing = await page.locator('.year-highlight .modal-status').textContent();
  // 独立に数え直して照合
  out.check = await page.evaluate(() => { let g = 0, n = 0; for (let m = 0; m < 12; m++) ALL_CALS.forEach(c => { const d = getMonthData(c, 2026, m); Object.keys(d).forEach(k => { const a = ansOf(d[k]); if (!a || isPredicted(d[k])) return; n++; if (isGoodAnswer(c, a)) g++; }); }); return [g, n]; });
  await shot('nightly1223-6-year-highlight', page);
  await closeAll();
};
