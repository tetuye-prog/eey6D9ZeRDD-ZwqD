module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showSettings());
  await page.waitForTimeout(300);
  const t = page.locator('#optCellMarksToggle');
  await t.scrollIntoViewIfNeeded();
  await shot('nightly1217-3-settings', page.locator('#modalBody'));
  out.sparkBefore = await page.locator('.perfect-spark').first().isVisible();
  await page.evaluate(() => { const c = document.getElementById('optCellMarksToggle'); c.checked = false; c.dispatchEvent(new Event('change')); });
  out.sparkAfterOff = await page.locator('.perfect-spark').first().isVisible();
  out.stored = await page.evaluate(() => localStorage.getItem('yesno:opt-cell-marks'));
  await page.evaluate(() => { const c = document.getElementById('optCellMarksToggle'); c.checked = true; c.dispatchEvent(new Event('change')); });
  out.sparkAfterOn = await page.locator('.perfect-spark').first().isVisible();
  await closeAll();
};
