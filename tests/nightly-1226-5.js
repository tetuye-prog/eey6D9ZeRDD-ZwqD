module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => showUnifiedStatsPopup()); await page.waitForTimeout(500);
  out.s5 = await page.locator('#crossCalSection').count() ? await page.locator('#crossCalSection').innerText() : 'none';
  if (out.s5 !== 'none') { await page.locator('#crossCalSection').scrollIntoViewIfNeeded(); await page.waitForTimeout(300); }
  await shot('nightly1226-5-crosscal', page);
  await closeAll();
};
