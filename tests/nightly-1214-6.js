module.exports = async ({ page, out, closeAll, shot }) => {
  // 12/13はAlcoholが崩れた日。今日(14)のAlcoholを良い答えにする
  await page.evaluate(() => { getMonthData('b', 2026, 11)[14] = { a: 'no', t: 1 }; showDailySummaryPopup(2026, 11, 14); });
  await page.waitForTimeout(500);
  out.banner = await page.locator('.recovery-banner').innerText().catch(() => 'NONE');
  await shot('nightly1214-6-recovery', page.locator('#modalBody'));
  await closeAll();
  await page.evaluate(() => { getMonthData('b', 2026, 11)[14] = { a: 'yes', t: 1 }; showDailySummaryPopup(2026, 11, 14); });
  out.none = await page.locator('.recovery-banner').count();
  await closeAll();
};
