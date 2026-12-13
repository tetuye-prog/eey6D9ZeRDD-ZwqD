module.exports = async ({ page, out, closeAll, shot }) => {
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 13));
  await page.waitForTimeout(400);
  out.box = await page.locator('.month-rate-box').innerText().catch(() => 'NONE');
  await shot('nightly1214-4-summary-month', page.locator('#modalBody'));
  await closeAll();
};
