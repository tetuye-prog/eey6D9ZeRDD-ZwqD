module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(400);
  out.chase = await page.locator('.wd-summary').allInnerTexts();
  const el = page.locator('.wd-summary', { hasText: '今年のベスト' }).first();
  if (await el.count()) await el.scrollIntoViewIfNeeded();
  await shot('nightly1217-5-month-chase', page.locator('#modalBody'));
  await closeAll();
};
