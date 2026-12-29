module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => { window.__o = allTomorrowPredicted; allTomorrowPredicted = () => true; const t = new Date(); showDailySummaryPopup(t.getFullYear(), t.getMonth(), t.getDate()); });
  await page.waitForTimeout(500);
  out.s4 = await page.evaluate(() => document.querySelector('button[data-action="ok"]').textContent);
  await shot('nightly1230-4-ok', page);
  await page.evaluate(() => { allTomorrowPredicted = window.__o; });
  await closeAll();
};
