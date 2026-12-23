module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(500);
  out.title = await page.locator('#monthThirdsSection .stats-section-title').innerText();
  out.rows = await page.locator('#monthThirdsSection .wd-row').count();
  out.note = await page.locator('#monthThirdsSection .wk-note, #monthThirdsSection .hm-summary').first().innerText();
  await page.locator('#monthThirdsSection').scrollIntoViewIfNeeded();
  await shot('nightly1224-5-thirds', page);
  await closeAll();
};
