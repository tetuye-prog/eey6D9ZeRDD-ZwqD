module.exports = async ({ page, out, closeAll }) => {
  await page.evaluate(() => {
    // 今日(土)の記録を未入力にして、過去の土曜は a/b が良い日・c が崩れ気味という状況にする
    ['a','b','c','d'].forEach(c => { delete getMonthData(c, 2026, 11)[19]; });
    const g = { a: 'no', b: 'no', c: 'yes', d: 'yes' };
    [12, 5].forEach(d => ['a','b','c','d'].forEach(c => { getMonthData(c, 2026, 11)[d] = { a: g[c], t: 1 }; }));
    [28, 21, 14].forEach(d => ['a','b','c','d'].forEach(c => { const m = d > 19 ? 10 : 11; getMonthData(c, 2026, m)[d] = { a: g[c], t: 1 }; }));
    showMoodSplash(() => {});
  });
  await page.waitForTimeout(600);
  out.strength = await page.locator('.morning-strength-box').innerText().catch(() => 'none');
  await page.screenshot({ path: 'docs/auto-screenshots/nightly1219-7-morning-strength-390.png' });
  await closeAll();
};
