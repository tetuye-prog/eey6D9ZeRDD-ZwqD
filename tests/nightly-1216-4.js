module.exports = async ({ page, out, shot, closeAll }) => {
  // 木曜(明日)のAlcoholが崩れやすい履歴を足す: 過去の木曜 12/10,12/3,11/26,11/19,11/12 をyesに
  await page.evaluate(() => {
    const k = 'yesno:b:2026-12'; const o = JSON.parse(localStorage.getItem(k)); [10, 3].forEach(d => o[d] = { a: 'yes', t: 1 }); localStorage.setItem(k, JSON.stringify(o));
    const k2 = 'yesno:b:2026-11'; const p = JSON.parse(localStorage.getItem(k2)); [26, 19, 12].forEach(d => p[d] = { a: 'yes', t: 1 }); localStorage.setItem(k2, JSON.stringify(p));
    if (typeof monthCache !== 'undefined') { try { monthCache.clear(); } catch (e) {} }
  });
  await page.reload(); await page.waitForTimeout(1200);
  out.html = await page.evaluate(() => buildSummaryTomorrowHtml(2026, 11, 16).replace(/<[^>]+>/g, ' '));
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 16));
  await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelector('.tomorrow-heads-up')?.scrollIntoView({ block: 'center' }));
  await shot('nightly1216-4-tomorrow-headsup', page.locator('#modalOverlay').first());
  await closeAll();
};
