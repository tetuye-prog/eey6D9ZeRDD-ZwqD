module.exports = async ({ page, out, closeAll, shot }) => {
  await page.evaluate(() => showSettings());
  await page.waitForTimeout(300);
  out.toggle = await page.locator('#optEveningToggle').count();
  await page.locator('#optEveningToggle').scrollIntoViewIfNeeded();
  await shot('nightly1214-3-settings', page.locator('#modalBody'));
  await page.locator('#optEveningToggle').evaluate(el => el.click());
  await page.waitForTimeout(300);
  out.key = await page.evaluate(() => localStorage.getItem('yesno:opt-evening'));
  await closeAll();
  await page.waitForTimeout(300);
  out.hintOff = await page.locator('.evening-hint').count();
  out.syncExcluded = await page.evaluate(() => !('yesno:opt-evening' in collectAllSyncableData()));
  await page.evaluate(() => { setOptFlag('yesno:opt-evening', true); updateCrossCalendarSummary(); });
  await page.waitForTimeout(300);
  out.hintOn = await page.locator('.evening-hint').count();
};
