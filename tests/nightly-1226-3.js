module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => showSettings()); await page.waitForTimeout(400);
  out.s3before = await page.locator('#tidyViewBtn').innerText();
  await page.locator('#tidyViewBtn').scrollIntoViewIfNeeded();
  await shot('nightly1226-3-tidy-before', page);
  await page.locator('#tidyViewBtn').click(); await page.waitForTimeout(500);
  out.s3after = await page.locator('#tidyViewBtn').innerText();
  out.s3flags = await page.evaluate(() => ['week-ribbon', 'chain', 'missed-outline', 'cell-marks'].map(k => localStorage.getItem('yesno:opt-' + k)));
  await page.locator('#tidyViewBtn').scrollIntoViewIfNeeded();
  await shot('nightly1226-3-tidy-after', page);
  await page.locator('#tidyViewBtn').click(); await page.waitForTimeout(500);
  out.s3restored = await page.evaluate(() => ['week-ribbon', 'chain', 'missed-outline', 'cell-marks'].map(k => localStorage.getItem('yesno:opt-' + k)));
  out.s3sync = await page.evaluate(() => Object.keys(collectAllSyncableData()).filter(k => k.startsWith('yesno:opt-')).length);
  await closeAll();
};
