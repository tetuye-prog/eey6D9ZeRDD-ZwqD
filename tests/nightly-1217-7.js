module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showMoodSplash(() => {}));
  await page.waitForTimeout(400);
  out.plan = await page.locator('.next-step-box', { hasText: 'もしもプラン' }).allInnerTexts();
  await shot('nightly1217-7-if-then', page.locator('#modalBody'));
  await closeAll();
};
