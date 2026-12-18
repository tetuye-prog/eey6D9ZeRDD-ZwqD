module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => { const n = new Date(); showDailySummaryPopup(n.getFullYear(), n.getMonth(), n.getDate() - 1); });
  await page.waitForTimeout(500);
  out.vsText = await page.locator('.vs-yesterday-box').innerText().catch(() => 'none');
  await page.screenshot({ path: 'docs/auto-screenshots/nightly1219-4-summary-vs-yesterday-390.png' });
  out.lines = await module.exports.lines({ page }); await closeAll();
};
module.exports.lines = async ({ page }) => page.evaluate(() => [3,4,5,8,9,13,14,15,18].map(d => d + ':' + (buildSummaryVsYesterdayHtml(2026, 11, d).replace(/<[^>]+>/g, '') || '-')));
