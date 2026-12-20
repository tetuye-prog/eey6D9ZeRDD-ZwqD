module.exports = async ({ page, out, shot }) => {
  await page.evaluate(() => switchToCalendar('a'));
  await page.waitForTimeout(500);
  out.chainLinks = await page.locator('#daysGrid .chain-link').count();
  out.chainDays = await page.locator('.day-cell:has(.chain-link)').evaluateAll(l => l.map(e => e.dataset.day).join(','));
  await shot('nightly1221-1-chain', page.locator('#daysGrid'));
};
