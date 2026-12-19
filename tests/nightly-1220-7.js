module.exports = async ({ page, out, shot, closeAll }) => {
  // 今日(12/20)は未記録の状態に戻して朝の画面
  await page.evaluate(() => {
    const key = (c) => c === 'a' ? 'yesno:2026-12' : `yesno:${c}:2026-12`;
    ['a','b','c','d'].forEach(c => { const o = JSON.parse(localStorage.getItem(key(c))); delete o[20]; localStorage.setItem(key(c), JSON.stringify(o)); });
  });
  await page.reload(); await page.waitForTimeout(1200);
  out.banner3 = await page.locator('#startupErrorBanner').count();
  await page.evaluate(() => showMoodSplash(() => closeModal()));
  await page.waitForTimeout(500);
  out.chips = await page.locator('.pledge-chip').allInnerTexts();
  await page.locator('.pledge-chip', { hasText: 'Exercise' }).click();
  out.pledgeMsg = await page.locator('#pledgeMsg').innerText();
  out.stored = await page.evaluate(() => localStorage.getItem('yesno:today-pledge'));
  await shot('nightly1220-7-morning-pledge', page.locator('#pledgeBox'));
  await closeAll();
  // 約束を守れた日のまとめ
  await page.evaluate(() => {
    const key = (c) => c === 'a' ? 'yesno:2026-12' : `yesno:${c}:2026-12`;
    const good = { a: 'no', b: 'no', c: 'yes', d: 'yes' };
    ['a','b','c','d'].forEach(c => { const o = JSON.parse(localStorage.getItem(key(c))); o[20] = { a: good[c], t: 1 }; localStorage.setItem(key(c), JSON.stringify(o)); });
  });
  await page.reload(); await page.waitForTimeout(1200);
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 20));
  await page.waitForTimeout(400);
  await page.waitForSelector('.pledge-kept', { timeout: 5000 }).catch(() => {});
  out.keptTitle = await page.locator('.pledge-kept .next-step-title').innerText().catch(() => 'none');
  await shot('nightly1220-7-summary-pledge-kept', page.locator('.pledge-box').first());
  await closeAll();
  // 守れなかった日
  await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('yesno:c:2026-12')); o[20] = { a: 'no', t: 1 }; localStorage.setItem('yesno:c:2026-12', JSON.stringify(o)); });
  await page.reload(); await page.waitForTimeout(1200);
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 20));
  await page.waitForTimeout(400);
  out.missBody = await page.locator('.pledge-box .next-step-body').first().innerText();
  await closeAll();
};
