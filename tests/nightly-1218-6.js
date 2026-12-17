module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => { const n = new Date(); const d = getMonthData('b', n.getFullYear(), n.getMonth()); d[18] = { a: 'no', t: 1 }; localStorage.setItem('yesno:b:2026-12', JSON.stringify(d)); memoCache && 0; });
  out.old = await page.evaluate(() => bestStreakBeforeDay('b', 2026, 11, 18));
  out.streak = await page.evaluate(() => computeCurrentStreakFor('b'));
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 18));
  await page.waitForTimeout(600);
  out.banner = await page.locator('.best-streak-banner').allTextContents();
  await shot('nightly1218-6-best-streak', page.locator('#modalOverlay'));
  await closeAll();
  out.noBannerForC = await page.evaluate(() => buildBestStreakBannerHtml(2026, 11, 17).length);
};
