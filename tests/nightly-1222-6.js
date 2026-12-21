module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showBadges());
  await page.waitForTimeout(500);
  out.lines = await page.locator('.badge-next-line').allTextContents();
  await page.locator('.badges-panel').scrollIntoViewIfNeeded();
  await shot('nightly1222-6-badges', page);
  await closeAll();
  await page.evaluate(() => { setCalendarEnabled(false); showBadges(); });
  out.hiddenCount = await page.locator('.badge-next-line').count();
  await page.evaluate(() => setCalendarEnabled(true));
};
