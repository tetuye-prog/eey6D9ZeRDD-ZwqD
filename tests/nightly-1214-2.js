module.exports = async ({ page, out, closeAll, shot }) => {
  out.hint = await page.locator('.evening-hint').innerText().catch(() => 'NONE');
  await shot('nightly1214-2-evening-hint', page.locator('#crossSummary'));
  await page.locator('.evening-hint').click();
  await page.waitForTimeout(600);
  out.modalOpen = await page.evaluate(() => document.getElementById('modalOverlay').classList.contains('active'));
  out.q = await page.locator('#modalQuestion').innerText().catch(() => '');
  await shot('nightly1214-2-opened', null);
  await closeAll();
};
