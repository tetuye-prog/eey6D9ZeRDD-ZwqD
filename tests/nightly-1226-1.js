module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => showUnifiedStatsPopup()); await page.waitForTimeout(500);
  const sec = page.locator('#streakRecordsSection');
  out.s1 = await sec.evaluate(el => ({ rows: el.querySelectorAll('.sr-row').length, classes: [...el.querySelectorAll('.sr-row')].map(r => r.className), fills: [...el.querySelectorAll('.sr-bar-fill')].map(f => getComputedStyle(f).backgroundColor) }));
  await sec.scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
  await shot('nightly1226-1-streakcolors', page);
  await closeAll();
};
