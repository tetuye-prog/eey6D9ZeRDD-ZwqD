module.exports = async ({ page, out, shot, closeAll }) => {
  out.s5 = await page.evaluate(() => { const h = buildWeeklyTrendHtml(); const m = /今週はここまで[^<]*<b>\d+%<\/b>[^<]*/.exec(h); return m ? m[0] : 'none'; });
  await page.evaluate(() => { showUnifiedStatsPopup(); });
  await page.waitForTimeout(600);
  await page.evaluate(() => { const w = document.querySelector('.wk-chart'); if (w) w.scrollIntoView({ block: 'center' }); });
  await page.waitForTimeout(500);
  await shot('nightly1230-5-weekly', page);
  await closeAll();
};
