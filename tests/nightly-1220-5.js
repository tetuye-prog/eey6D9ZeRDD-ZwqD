module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(600);
  out.before = await page.locator('#memoLinkSection').innerText();
  await closeAll();
  await page.evaluate(() => { ['a','b','c','d'].forEach(c => [15,16,17,18,19].forEach(d => saveMemo(c, 2026, 11, d, 'できた日のメモ', 'confirmed'))); });
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(600);
  out.after = await page.locator('#memoLinkSection').innerText();
  await page.locator('#memoLinkSection').scrollIntoViewIfNeeded();
  await shot('nightly1220-5-memo-link', page.locator('#memoLinkSection'));
  await closeAll();
};
