module.exports = async ({ page, out, closeAll }) => {
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(500);
  out.link = await page.locator('#exerciseLinkSection').innerText();
  await page.evaluate(() => document.getElementById('exerciseLinkSection').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(200);
  await page.screenshot({ path: 'docs/auto-screenshots/nightly1219-5-exercise-link-390.png' });
  await closeAll();
};
