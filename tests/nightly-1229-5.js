module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => showUnifiedStatsPopup()); await page.waitForTimeout(500);
  out.s5 = await page.evaluate(() => (document.querySelector('#calWeekdayHardSection') || {}).innerText);
  await page.locator('#calWeekdayHardSection').scrollIntoViewIfNeeded();
  await shot('nightly1229-5-weekday-hard', page);
  await closeAll();
};
