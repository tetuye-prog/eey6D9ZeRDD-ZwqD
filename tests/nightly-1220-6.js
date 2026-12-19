module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => {
    const key = (c) => c === 'a' ? 'yesno:2026-12' : `yesno:${c}:2026-12`;
    const good = { a: 'no', b: 'no', c: 'yes', d: 'yes' };
    ['a','b','c','d'].forEach(c => { const o = JSON.parse(localStorage.getItem(key(c))); o[20] = { a: good[c], t: 1 }; if (c === 'c') o[2] = { a: 'yes', t: 1 }; localStorage.setItem(key(c), JSON.stringify(o)); });
    localStorage.setItem('yesno:opt-goal-pct', '80');
  });
  await page.reload(); await page.waitForTimeout(1200);
  out.banner2 = await page.locator('#startupErrorBanner').count();
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 20));
  await page.waitForTimeout(500);
  out.monthGoalBanner = await page.locator('.month-goal-banner').innerText().catch(() => 'none');
  await shot('nightly1220-6-month-goal', page.locator('#modalBody'));
  await closeAll();
  // 目標を70%にすると、昨日までで既に届いているので出ない
  await page.evaluate(() => { localStorage.setItem('yesno:opt-goal-pct', '70'); showDailySummaryPopup(2026, 11, 20); });
  await page.waitForTimeout(300);
  out.noBannerWhenAlreadyReached = await page.locator('.month-goal-banner').count();
  await closeAll();
  await page.evaluate(() => localStorage.setItem('yesno:opt-goal-pct', '80'));
};
