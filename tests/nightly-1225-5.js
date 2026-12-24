module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => showUnifiedStatsPopup()); await page.waitForTimeout(500);
  out.text = await page.locator('#rolling30Section').innerText();
  await page.evaluate(() => document.getElementById('rolling30Section').scrollIntoView({ block: 'center' })); await page.waitForTimeout(200);
  await shot('nightly1225-5-rolling30', page);
  await closeAll();
};
