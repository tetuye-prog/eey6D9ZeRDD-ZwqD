module.exports = async ({ page, out, shot }) => {
  await page.evaluate(() => switchToCalendar('c'));
  await page.waitForTimeout(700);
  out.memoDotDays = await page.locator('.day-cell:has(.memo-dot)').evaluateAll(l => l.map(e => e.dataset.day));
  await shot('nightly1218-1-memo-dot', page.locator('#daysGrid'));
};
