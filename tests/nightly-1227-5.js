module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(900);
  out.s5 = await page.evaluate(() => document.getElementById('perfectWeekdaySection').innerText.replace(/\n/g, ' | ').slice(0, 400));
  await page.evaluate(() => document.getElementById('perfectWeekdaySection').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  await shot('nightly1227-5-perfect-weekday', page);
  await closeAll();
};
