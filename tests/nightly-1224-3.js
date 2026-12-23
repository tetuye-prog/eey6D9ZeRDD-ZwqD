module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => { localStorage.removeItem('yesno:opt-settings-folded'); showSettings(); });
  await page.waitForTimeout(400);
  out.groups = await page.locator('.settings-group-title').count();
  out.visibleBefore = await page.locator('#modalBody .settings-row:visible').count();
  await page.locator('.settings-group-title').nth(1).click();
  await page.locator('.settings-group-title').nth(2).click();
  out.visibleAfter = await page.locator('#modalBody .settings-row:visible').count();
  out.stored = await page.evaluate(() => localStorage.getItem('yesno:opt-settings-folded'));
  out.exportVisible = await page.locator('#exportDataBtn').isVisible();
  out.syncExcluded = await page.evaluate(() => !('yesno:opt-settings-folded' in collectAllSyncableData()));
  await page.evaluate(() => { document.querySelector('#modalScrollArea').scrollTop = 0; });
  await shot('nightly1224-3-settings-folded', page);
  // 再表示で状態が残る
  await page.evaluate(() => { closeModal(); }); await page.waitForTimeout(500); await page.evaluate(() => showSettings()); await page.waitForTimeout(400);
  out.persistedClosed = await page.locator('.settings-group-title.sg-closed').count();
  await page.locator('.settings-group-title').nth(1).click(); await page.locator('.settings-group-title').nth(2).click();
  out.reopened = await page.locator('#modalBody .settings-row:visible').count() === out.visibleBefore;
  await page.evaluate(() => localStorage.removeItem('yesno:opt-settings-folded'));
  await closeAll();
};
