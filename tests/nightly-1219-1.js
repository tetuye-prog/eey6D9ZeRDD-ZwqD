module.exports = async ({ page, out, shot }) => {
  await page.evaluate(() => switchToCalendar('a'));
  await page.waitForTimeout(600);
  out.monthBarText = await page.locator('#monthBar').innerText().catch(() => 'none');
  out.monthBarVisible = await page.locator('#monthBar').isVisible();
  await shot('nightly1219-1-month-bar', page.locator('.nav'));
  await page.screenshot({ path: 'docs/auto-screenshots/nightly1219-1-month-bar-full-390.png' });
};
