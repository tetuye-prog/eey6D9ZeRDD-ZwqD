module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showDailySummaryPopup(2027, 0, 14));
  await page.waitForTimeout(800);
  out.s4 = await page.evaluate(() => document.getElementById('modalDate').textContent);
  await page.evaluate(() => { document.querySelector('#modalBody').scrollTop = 0; });
  await shot('nightly0101-4-summary-date', page);
  await page.evaluate(() => showDailySummaryPopup(2027, 0, 31));
  out.s4last = await page.evaluate(() => document.getElementById('modalDate').textContent);
  await closeAll();
};
