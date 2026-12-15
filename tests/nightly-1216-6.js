module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => { const k = 'yesno:2026-12'; const o = JSON.parse(localStorage.getItem(k)); o[13] = { a: 'yes', t: 1 }; localStorage.setItem(k, JSON.stringify(o)); });
  await page.reload(); await page.waitForTimeout(1200);
  out.info = await page.evaluate(() => todayStreakInfo(2026, 11, 16).map(x => x.cal + x.st + (x.hit ? 'HIT' : '')));
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 16));
  await page.waitForTimeout(300);
  out.banner = await page.evaluate(() => document.querySelector('.perfect-milestone')?.innerText);
  await shot('nightly1216-6-streak3-milestone', page.locator('#modalOverlay').first());
  await closeAll();
};
