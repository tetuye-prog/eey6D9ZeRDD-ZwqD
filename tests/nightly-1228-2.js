module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => showUnifiedStatsPopup()); await page.waitForTimeout(500);
  out.s2before = await page.evaluate(() => getComputedStyle(document.getElementById('statsTopBtn')).display);
  await page.evaluate(() => { document.getElementById('modalScrollArea').scrollTop = 1500; }); await page.waitForTimeout(300);
  out.s2after = await page.evaluate(() => getComputedStyle(document.getElementById('statsTopBtn')).display);
  await shot('nightly1228-2-top-btn', page);
  await page.locator('#statsTopBtn').click(); await page.waitForTimeout(900);
  out.s2top = await page.evaluate(() => document.getElementById('modalScrollArea').scrollTop);
};
