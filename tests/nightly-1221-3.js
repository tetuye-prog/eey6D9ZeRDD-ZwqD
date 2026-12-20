module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showSettings());
  await page.waitForTimeout(300);
  out.chainToggle = await page.locator('#optChainToggle').isChecked();
  out.seasonToggle = await page.locator('#optSeasonToggle').isChecked();
  await page.locator('#optChainToggle').scrollIntoViewIfNeeded();
  await shot('nightly1221-3-settings', page.locator('#modalBody'));
  await page.locator('#optChainToggle').evaluate(e => e.click());
  out.noChainClass = await page.evaluate(() => document.documentElement.classList.contains('no-chain'));
  out.stored = await page.evaluate(() => localStorage.getItem('yesno:opt-chain'));
  await page.locator('#optChainToggle').evaluate(e => e.click());
  out.chainBack = await page.evaluate(() => !document.documentElement.classList.contains('no-chain'));
  out.syncExcluded = await page.evaluate(() => { localStorage.setItem('yesno:opt-chain','0'); const d = collectAllSyncableData(); const r = !JSON.stringify(d).includes('opt-chain'); localStorage.setItem('yesno:opt-chain','1'); return r; });
  await closeAll();
};
