module.exports = async ({ page, out, closeAll, shot }) => {
  await page.evaluate(() => { [[11, 2], [11, 3], [11, 5]].forEach(([m, d]) => ALL_CALS.forEach(c => { getMonthData(c, 2026, m)[d] = { a: goodAnswerFor(c), t: 1 }; })); });
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(500);
  out.sec = await page.locator('#perfectMonthSection').innerText().catch(() => 'NONE');
  await page.locator('#perfectMonthSection').scrollIntoViewIfNeeded();
  await shot('nightly1214-5-perfect-month', page.locator('#perfectMonthSection'));
  await closeAll();
};
