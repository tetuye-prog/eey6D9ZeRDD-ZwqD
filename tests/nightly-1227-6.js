module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  out.s6before = await page.evaluate(() => buildYearTurnBannerHtml(2026, 11, 27));
  await page.clock.setSystemTime(new Date('2026-12-30T21:30:00+09:00'));
  out.s6end = await page.evaluate(() => buildYearTurnBannerHtml(2026, 11, 30).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 30)); await page.waitForTimeout(500);
  out.s6inPopup = await page.evaluate(() => !!document.querySelector('#modalBody .perfect-banner .perfect-banner-icon') && document.getElementById('modalBody').innerText.includes('今年は'));
  await shot('nightly1227-6-yearend', page);
  await closeAll();
  await page.evaluate(() => { localStorage.setItem('yesno:opt-milestone-banners', '0'); });
  out.s6off = await page.evaluate(() => buildYearTurnBannerHtml(2026, 11, 30));
  await page.evaluate(() => { localStorage.removeItem('yesno:opt-milestone-banners'); });
  await page.clock.setSystemTime(new Date('2027-01-02T08:00:00+09:00'));
  out.s6ny = await page.evaluate(() => buildYearTurnBannerHtml(2027, 0, 2).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  out.s6notToday = await page.evaluate(() => buildYearTurnBannerHtml(2027, 0, 1));
  await page.clock.setSystemTime(new Date('2026-12-27T22:00:00+09:00'));
};
