module.exports = async ({ page, out, closeAll, shot }) => {
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(600);
  out.rec = await page.locator('#recoverySection').innerText().catch(() => 'none');
  await page.locator('#recoverySection').scrollIntoViewIfNeeded().catch(() => {});
  await shot('nightly1215-5-recovery', page.locator('#recoverySection'));
  await closeAll();
};
