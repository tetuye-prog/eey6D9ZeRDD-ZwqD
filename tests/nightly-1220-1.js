module.exports = async ({ page, out, shot }) => {
  await page.evaluate(() => switchToCalendar('c'));
  await page.waitForTimeout(600);
  out.weekRibbons = await page.locator('.week-ribbon').count();
  out.ribbonDays = await page.locator('.day-cell:has(.week-ribbon)').evaluateAll(l => l.map(e => e.dataset.day));
  await shot('nightly1220-1-week-ribbon', page.locator('#daysGrid'));
};
