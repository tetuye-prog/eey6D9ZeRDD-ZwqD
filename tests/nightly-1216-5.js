module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(400);
  out.cmd = await page.evaluate(() => document.getElementById('calMonthDeltaSection')?.innerText);
  await page.evaluate(() => document.getElementById('calMonthDeltaSection').scrollIntoView({ block: 'center' }));
  await shot('nightly1216-5-cal-month-delta', page.locator('#modalOverlay').first());
  await closeAll();
};
