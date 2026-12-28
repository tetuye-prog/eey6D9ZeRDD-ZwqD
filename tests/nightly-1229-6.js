module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  // 今月に全部できた日を作る: 12/22,12/23(今日の確定も全部できたことにする)
  await page.evaluate(() => {
    const t = new Date(); const ym = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0');
    const good = { a: 'yes', b: 'no', c: 'yes', d: 'yes' };
    [t.getDate() - 1, t.getDate() - 2, t.getDate()].forEach(dd => ['a', 'b', 'c', 'd'].forEach(c => {
      const o = getMonthData(c, t.getFullYear(), t.getMonth()); o[dd] = { a: goodAnswerFor(c), t: 1 };
    }));
    // 先月は全部できた日を1日だけにする
  });
  out.s6 = await page.evaluate(() => { const t = new Date(); return [isPerfectDay(t.getFullYear(), t.getMonth(), t.getDate()), buildPerfectDayCelebrationHtml(t.getFullYear(), t.getMonth(), t.getDate()).replace(/<[^>]+>/g, '')]; });
  await page.evaluate(() => { const t = new Date(); showDailySummaryPopup(t.getFullYear(), t.getMonth(), t.getDate()); }); await page.waitForTimeout(400);
  await shot('nightly1229-6-perfect', page);
  await closeAll();
};
