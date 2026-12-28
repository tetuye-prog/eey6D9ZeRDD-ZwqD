module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => showSettings()); await page.waitForTimeout(400);
  out.s3default = await page.evaluate(() => document.getElementById('optBigPopupToggle').checked);
  await page.locator('#optBigPopupToggle').scrollIntoViewIfNeeded();
  await page.locator('#optBigPopupToggle').evaluate(e => e.click()); await page.waitForTimeout(200);
  await shot('nightly1229-3-settings-on', page);
  out.s3class = await page.evaluate(() => [document.documentElement.classList.contains('big-popup'), localStorage.getItem('yesno:opt-big-popup'), Object.keys(collectAllSyncableData()).filter(k => /big-popup/.test(k))]);
  await closeAll();
  await page.evaluate(() => { const t = new Date(); showDailySummaryPopup(t.getFullYear(), t.getMonth(), t.getDate()); }); await page.waitForTimeout(400);
  await shot('nightly1229-3-summary-big', page);
  await closeAll();
  await page.evaluate(() => { localStorage.removeItem('yesno:opt-big-popup'); applyBigPopupOpt(); });
};
