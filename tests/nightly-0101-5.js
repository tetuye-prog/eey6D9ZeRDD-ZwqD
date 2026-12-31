module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(800);
  out.s5 = await page.evaluate(() => { const e = document.getElementById('bestWeekBox'); if (e) e.scrollIntoView({ block: 'center' }); return e ? e.textContent : null; });
  await shot('nightly0101-5-bestweek', page);
  await closeAll();
};
