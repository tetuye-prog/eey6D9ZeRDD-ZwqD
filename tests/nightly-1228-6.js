module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  // 今日(日曜)を含む週で、月〜土のうち5日を「良い日」、今日も良い日にして5日に届いた日を作る
  const r = await page.evaluate(() => {
    const n = new Date(); const mon = new Date(n.getFullYear(), n.getMonth(), n.getDate() - ((n.getDay() + 6) % 7));
    const W = ['yes','no','yes','yes'];
    for (let i = 0; i < 7; i++) { const d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
      if (d > n) break;
      ['a','b','c','d'].forEach((c, j) => { getMonthData(c, d.getFullYear(), d.getMonth())[d.getDate()] = { a: (i < 4 || d.getTime() === new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime()) ? W[j] : (W[j] === 'yes' ? 'no' : 'yes'), t: 1 }; });
    }
    return buildWeekGoalBannerHtml(n.getFullYear(), n.getMonth(), n.getDate()).replace(/<[^>]+>/g, '|');
  });
  out.s6banner = r;
  await page.evaluate(() => { const n = new Date(); showDailySummaryPopup(n.getFullYear(), n.getMonth(), n.getDate()); }); await page.waitForTimeout(900);
  await shot('nightly1228-6-week-streak', page);
  await closeAll();
};
