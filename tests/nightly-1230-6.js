module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => { const t = new Date(); showDailySummaryPopup(t.getFullYear(), t.getMonth(), t.getDate()); });
  await page.waitForTimeout(500);
  out.s6 = await page.evaluate(async () => { const m = document.querySelector('.daily-summary-top'); m.click(); await new Promise(r => setTimeout(r, 100)); return [m.style.cursor, m.classList.contains('ds-medal-pop')]; });
  await shot('nightly1230-6-medal', page);
  await closeAll();
};
