module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => showSettings()); await page.waitForTimeout(400);
  out.s3default = await page.evaluate(() => [document.getElementById('optCalmToggle').checked, document.documentElement.classList.contains('calm')]);
  await page.locator('#optCalmToggle').scrollIntoViewIfNeeded();
  await shot('nightly1227-3-calm-off', page);
  await page.locator('#optCalmToggle').evaluate(e => e.click()); await page.waitForTimeout(200);
  out.s3on = await page.evaluate(() => [localStorage.getItem('yesno:opt-calm'), document.documentElement.classList.contains('calm'), Object.keys(collectAllSyncableData()).includes('yesno:opt-calm')]);
  await page.locator('#optCalmToggle').scrollIntoViewIfNeeded();
  await shot('nightly1227-3-calm-on', page);
  await closeAll();
  await page.evaluate(() => showUnifiedStatsPopup()); await page.waitForTimeout(100);
  out.s3statsOpacity = await page.evaluate(() => getComputedStyle(document.querySelector('.stats-section')).opacity);
  await closeAll();
  await page.evaluate(() => { localStorage.setItem('yesno:opt-calm', '0'); applyCalmOpt && applyCalmOpt(); });
  out.s3off = await page.evaluate(() => document.documentElement.classList.contains('calm'));
};
