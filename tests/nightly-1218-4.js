module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => { localStorage.removeItem('yesno:summary-confirmed-shown'); showMoodSplash(() => {}); });
  await page.waitForTimeout(500);
  out.memoLine = await page.locator('.yr-memo').textContent().catch(() => null);
  await shot('nightly1218-4-morning-memo', page.locator('#modalOverlay'));
  await closeAll();
  await page.evaluate(() => { const n = new Date(); showDailySummaryPopup(n.getFullYear(), n.getMonth(), 17); });
  await page.waitForTimeout(400);
  out.summaryHasWarn = await page.evaluate(() => document.querySelector('.daily-summary').textContent.includes('⚠️'));
  await closeAll();
};
