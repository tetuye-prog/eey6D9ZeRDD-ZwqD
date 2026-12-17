module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(500);
  out.sec = await page.locator('#weekdayWeekendSection').innerText();
  await page.locator('#weekdayWeekendSection').scrollIntoViewIfNeeded();
  await shot('nightly1218-5-weekday-weekend', page.locator('#weekdayWeekendSection'));
  await closeAll();
};
