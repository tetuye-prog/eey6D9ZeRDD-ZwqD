module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 16));
  await page.waitForTimeout(300);
  out.rows = await page.locator('.daily-summary-row.ds-tappable').count();
  await shot('nightly1216-2-summary-tap', page.locator('#modalOverlay .modal, #modalOverlay').first());
  await page.locator('.daily-summary-row[data-row-cal="c"]').click();
  await page.waitForTimeout(900);
  out.afterTap = await page.evaluate(() => ({ active: document.getElementById('modalOverlay').classList.contains('active'), cal: document.querySelector('.cal-tab.active')?.getAttribute('data-cal'), q: document.getElementById('modalQuestion')?.textContent }));
  await closeAll();
};
