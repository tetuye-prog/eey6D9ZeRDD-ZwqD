module.exports = async ({ page, out, closeAll, shot }) => {
  await closeAll();
  out.jumpCols = await page.locator('.cross-jump').count();
  const before = await page.evaluate(() => activeCal);
  await page.locator('.cross-jump[data-jump-cal="c"]').click();
  await page.waitForTimeout(700);
  out.afterCal = await page.evaluate(() => activeCal);
  out.modalOpen = await page.evaluate(() => document.getElementById('modalOverlay').classList.contains('active'));
  await shot('nightly1213-2-jump-modal');
  await closeAll();
  await page.locator('.cross-jump[data-jump-cal="a"]').click();
  await page.waitForTimeout(700);
  out.backToA = await page.evaluate(() => activeCal);
  out.before = before;
  await closeAll();
};
