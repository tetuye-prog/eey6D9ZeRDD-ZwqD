module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(700);
  out.momentum = await page.locator('#momentumSection').innerText();
  await page.locator('#momentumSection').scrollIntoViewIfNeeded();
  await shot('nightly1222-5-momentum', page);
  await closeAll();
  await page.evaluate(() => { setCalendarEnabled(false); showUnifiedStatsPopup(); });
  await page.waitForTimeout(500);
  out.hidden = (await page.locator('#momentumSection').innerText()).slice(0, 120) + ' | ' + (await page.locator('#lifetimeSection').innerText()).slice(-40);
  await page.evaluate(() => setCalendarEnabled(true));
};
