module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => { const t = new Date(); showDailySummaryPopup(t.getFullYear(), t.getMonth(), t.getDate()); });
  await page.waitForTimeout(120);
  out.s1_rowAnim = await page.evaluate(() => { const r = document.querySelector('.daily-summary > .daily-summary-row'); const c = getComputedStyle(r); return [c.animationName, c.animationFillMode]; });
  await page.waitForTimeout(1200);
  out.s1_rowsVisible = await page.evaluate(() => [...document.querySelectorAll('.daily-summary > .daily-summary-row')].map(r => getComputedStyle(r).opacity));
  await shot('nightly1231-1-summary', page);
  await closeAll();
};
