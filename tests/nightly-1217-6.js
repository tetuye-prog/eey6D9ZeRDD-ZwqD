module.exports = async ({ page, out, shot, closeAll }) => {
  // 今日(17日)の確定を用意: 4つ全部「できた」。昨日までの通算が節目をまたぐよう、現在の通算を数えて確認
  // 通算を296にするため、古い月にカレンダーbの「できた」を69日分足す
  await page.evaluate(() => {
    const add = (k, n) => { const o = {}; for (let d = 1; d <= n; d++) o[d] = { a: 'no', t: 1 }; localStorage.setItem('yesno:b:' + k, JSON.stringify(o)); };
    add('2026-08', 31); add('2026-07', 31); add('2026-06', 7);
  });
  const info = await page.evaluate(() => {
    const t = new Date();
    ['a','b','c','d'].forEach(cal => { setAnswerForCal && 0; });
    return { y: t.getFullYear(), m: t.getMonth(), d: t.getDate() };
  });
  // 通算が丁度100をまたぐように、昨日までの「できた」数を数えて今日の分を調整する
  const before = await page.evaluate(() => {
    let n = 0; const now = new Date(), tk = now.getFullYear()*10000 + now.getMonth()*100 + now.getDate();
    const months = new Set(); for (let i = 0; i < localStorage.length; i++) { const m = /^yesno:(?:[a-d]:)?(\d{4})-(\d{2})$/.exec(localStorage.key(i)||''); if (m) months.add(m[1]+'-'+m[2]); }
    months.forEach(k => { const y=+k.slice(0,4), mo=+k.slice(5,7)-1; ['a','b','c','d'].forEach(cal => { const d = getMonthData(cal,y,mo); Object.keys(d).forEach(x => { const e=d[x], a=ansOf(e); if (a && !isPredicted(e) && isGoodAnswer(cal,a) && y*10000+mo*100+(+x) < tk) n++; }); }); });
    return n;
  });
  out.beforeGood = before;
  // 節目(50/100/200…)の直前になるよう、今日の分として入れる数を決める
  const target = [50,100,200,300,500].find(m => m > before);
  out.target = target;
  await page.evaluate((need) => {
    const now = new Date(); const cals = ['a','b','c','d'];
    cals.forEach((cal, i) => {
      const data = getMonthData(cal, now.getFullYear(), now.getMonth());
      data[now.getDate()] = { a: goodAnswerFor(cal), t: 1 };
    });
  }, 0);
  await page.evaluate(() => { const n = new Date(); showDailySummaryPopup(n.getFullYear(), n.getMonth(), n.getDate()); });
  await page.waitForTimeout(300);
  out.banners = await page.locator('.perfect-banner').allInnerTexts();
  await shot('nightly1217-6-total-milestone', page.locator('#modalBody'));
  await closeAll();
};
