module.exports = async ({ page, out, closeAll }) => {
  // 土曜19:00。今週(12/14月〜)は月〜金が良い日。今日(土)の4つを確定させるとき、金曜までで5日→今日はまだ5日目に届かない設定にするため、水曜を崩してから確認
  await page.evaluate(() => {
    // 12/16(水)を全部できなかった日にする → 月・火・木・金=4日。今日が良い日になれば5日に届く
    const bad = { a: 'yes', b: 'yes', c: 'no', d: 'no' }, good = { a: 'no', b: 'no', c: 'yes', d: 'yes' };
    ['a','b','c','d'].forEach(c => {
      const o = getMonthData(c, 2026, 11); o[16] = { a: bad[c], t: 1 }; o[19] = { a: good[c], t: 1 };
    });
  });
  await page.evaluate(() => { const n = new Date(); showDailySummaryPopup(n.getFullYear(), n.getMonth(), n.getDate()); });
  await page.waitForTimeout(700);
  out.banner5 = await page.locator('.week-goal-banner').innerText().catch(() => 'none');
  await page.screenshot({ path: 'docs/auto-screenshots/nightly1219-6-week-goal-390.png' });
  await closeAll();
  // 7日そろう場合(日曜扱いではないが、全日良い日に戻して判定関数だけ確認)
  out.banner7 = await page.evaluate(() => {
    ['a','b','c','d'].forEach(c => { const o = getMonthData(c, 2026, 11); o[16] = { a: { a: 'no', b: 'no', c: 'yes', d: 'yes' }[c], t: 1 }; });
    const n = new Date(); return buildWeekGoalBannerHtml(n.getFullYear(), n.getMonth(), n.getDate()).replace(/<[^>]+>/g, '') || 'none(5日目は過去に達成済み=出ない)';
  });
};
