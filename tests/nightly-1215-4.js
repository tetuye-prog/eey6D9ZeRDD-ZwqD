module.exports = async ({ page, out, closeAll, shot }) => {
  await page.evaluate(() => { const n = new Date(); showDailySummaryPopup(n.getFullYear(), n.getMonth(), n.getDate()); });
  await page.waitForTimeout(500);
  out.week = await page.locator('.summary-week-box').innerText().catch(() => 'none');
  await shot('nightly1215-4-summary-week', page.locator('#modalBody'));
  await closeAll();
};
