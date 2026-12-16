module.exports = async ({ page, out, shot }) => {
  await page.click('#prevMonth'); await page.waitForTimeout(600);
  out.chipShown = await page.locator('.back-to-now').count();
  out.labelBefore = await page.locator('#monthLabel').innerText();
  await shot('nightly1217-2-back-to-now-chip', page.locator('.nav').first());
  await page.locator('.back-to-now').click(); await page.waitForTimeout(600);
  out.labelAfter = await page.locator('#monthLabel').innerText();
  out.chipAfter = await page.locator('.back-to-now').count();
  out.modalOpen = await page.evaluate(() => document.getElementById('modalOverlay').classList.contains('active'));
};
