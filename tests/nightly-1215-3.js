module.exports = async ({ page, out, closeAll, shot }) => {
  await page.evaluate(() => showSettings());
  await page.waitForTimeout(300);
  out.toggle = await page.locator('#optGuardToggle').count();
  await page.locator('#optGuardToggle').scrollIntoViewIfNeeded();
  await shot('nightly1215-3-settings', page.locator('#modalBody'));
  await page.locator('#optGuardToggle').evaluate(el => el.click());
  await page.waitForTimeout(300);
  out.key = await page.evaluate(() => localStorage.getItem('yesno:opt-streak-guard'));
  out.syncExcluded = await page.evaluate(() => !('yesno:opt-streak-guard' in collectAllSyncableData()));
  await page.evaluate(() => setOptFlag('yesno:opt-streak-guard', true));
  await closeAll();
};
