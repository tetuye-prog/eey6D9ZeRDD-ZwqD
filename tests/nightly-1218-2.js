module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => switchToCalendar('a'));
  await page.waitForTimeout(600);
  await page.evaluate(() => { document.getElementById('modalOverlay').classList.remove('active'); return setAnswer(18, 'no', true, true); });
  await page.waitForTimeout(1500);
  out.chipText = await page.locator('#nextCalChip').textContent().catch(() => null);
  await shot('nightly1218-2-next-chip', page);
  await page.locator('#nextCalChip').click();
  await page.waitForTimeout(900);
  out.activeAfter = await page.evaluate(() => activeCal);
  out.modalOpen = await page.evaluate(() => document.getElementById('modalOverlay').classList.contains('active'));
  await closeAll();
};
