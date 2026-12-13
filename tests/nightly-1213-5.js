module.exports = async ({ page, out, closeAll, shot }) => {
  await closeAll();
  await page.evaluate(() => { showUnifiedStatsPopup(); });
  await page.waitForSelector('#weeklyTrendSection .wk-col');
  out.weeks = await page.locator('#weeklyTrendSection .wk-col').count();
  out.trend = (await page.locator('#weeklyTrendSection .wd-summary').innerText()).replace(/\n/g, ' ');
  out.effect0 = await page.locator('#weeklyTrendSection .wk-effect, #weeklyTrendSection .wk-note').last().innerText();
  // 効果の検証: 過去の日にひとことログを仕込む(見た日=偶数日)
  await page.evaluate(() => {
    const o = {}; for (let d = 1; d <= 12; d++) if (d % 2 === 0) o['2026-12-' + String(d).padStart(2, '0')] = 1;
    localStorage.setItem('yesno:nudge-log', JSON.stringify(o));
    document.getElementById('modalOverlay').classList.remove('active'); showUnifiedStatsPopup();
  });
  out.effect = (await page.locator('#weeklyTrendSection .wk-effect').innerText().catch(() => 'NONE')).replace(/\n/g, ' ');
  await page.locator('#weeklyTrendSection').scrollIntoViewIfNeeded();
  await shot('nightly1213-5-weekly-trend', page.locator('#weeklyTrendSection'));
  await page.evaluate(() => localStorage.removeItem('yesno:nudge-log'));
  await closeAll();
};
