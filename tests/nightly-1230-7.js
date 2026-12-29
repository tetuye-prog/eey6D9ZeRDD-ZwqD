module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => { window.__t = todayStreakInfo; todayStreakInfo = (y,m,d) => [{cal:'c',name:'Exercise',st:6,next:7,hit:false},{cal:'b',name:'Alcohol',st:5,next:7,hit:false}]; });
  out.s7 = await page.evaluate(() => { const t = new Date(); const h = buildSummaryStreakHtml(t.getFullYear(), t.getMonth(), t.getDate()); const m = /明日できれば節目|あと2日、1日ずつ/.exec(h); return [h.length, m && m[0], h.replace(/<[^>]+>/g,'').slice(0,200)]; });
  await page.evaluate(() => { const t = new Date(); showDailySummaryPopup(t.getFullYear(), t.getMonth(), t.getDate()); });
  await page.waitForTimeout(500);
  await shot('nightly1230-7-summary', page);
  await page.evaluate(() => { todayStreakInfo = window.__t; });
  await closeAll();
};
