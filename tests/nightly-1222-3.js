module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showSettings());
  await page.waitForTimeout(400);
  const row = page.locator('#optMissedToggle').locator('xpath=ancestor::div[contains(@class,"settings-row")]');
  await row.scrollIntoViewIfNeeded();
  await shot('nightly1222-3-settings', page);
  out.defaultOn = await page.evaluate(() => [optMissedToggle.checked, optMemoHintToggle.checked]);
  await page.evaluate(() => { optMissedToggle.click(); optMemoHintToggle.click(); });
  out.stored = await page.evaluate(() => [localStorage.getItem('yesno:opt-missed-outline'), localStorage.getItem('yesno:opt-memo-hint')]);
  out.syncExcluded = await page.evaluate(() => { const d = collectAllSyncableData(); return !('yesno:opt-missed-outline' in d) && !('yesno:opt-memo-hint' in d); });
  await page.evaluate(() => { optMissedToggle.click(); optMemoHintToggle.click(); });
  await closeAll();
};
