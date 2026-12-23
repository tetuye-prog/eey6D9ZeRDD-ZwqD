module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => {
    ['a','b','c','d'].forEach(c => { const k = c === 'a' ? 'yesno:2026-12' : `yesno:${c}:2026-12`; const o = JSON.parse(localStorage.getItem(k) || '{}'); o[31] = { a: goodAnswerFor(c), t: 1 }; localStorage.setItem(k, JSON.stringify(o)); });
    Object.keys(monthCache).forEach(k => delete monthCache[k]);
    showDailySummaryPopup(2026, 11, 31);
  });
  await page.waitForTimeout(400);
  out.monthEndText = await page.locator('.monthend-box').innerText();
  await page.evaluate(() => { closeModal(); setTimeout(() => showDailySummaryPopup(2026, 11, 15), 500); }); await page.waitForTimeout(900);
  out.noBannerMidMonth = (await page.locator('.monthend-box').count()) === 0;
  await page.evaluate(() => { closeModal(); setTimeout(() => showDailySummaryPopup(2026, 11, 31), 500); }); await page.waitForTimeout(900);
  await page.locator('.monthend-box').scrollIntoViewIfNeeded();
  await shot('nightly1224-6-monthend', page);
  await closeAll();
};
