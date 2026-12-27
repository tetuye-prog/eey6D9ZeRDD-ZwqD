module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  const now = await page.evaluate(() => { const n = new Date(); return [n.getFullYear(), n.getMonth(), n.getDate()]; });
  const set = (vals) => page.evaluate(([y, m, d, vals]) => { ['a','b','c','d'].forEach(c => { getMonthData(c, y, m)[d] = { a: vals[c], t: 1 }; }); }, [...now, vals]);
  await set({ a: 'yes', b: 'yes', c: 'no', d: 'yes' });
  await page.evaluate(([y, m, d]) => showDailySummaryPopup(y, m, d), now); await page.waitForTimeout(300);
  out.s4partial = await page.evaluate(() => document.querySelector('.summary-caption') && document.querySelector('.summary-caption').textContent);
  await shot('nightly1228-4-partial', page);
  await closeAll();
  await set({ a: 'no', b: 'yes', c: 'no', d: 'no' });
  await page.evaluate(([y, m, d]) => showDailySummaryPopup(y, m, d), now); await page.waitForTimeout(300);
  out.s4allbad = await page.evaluate(() => document.querySelector('.summary-caption') && document.querySelector('.summary-caption').textContent);
  await shot('nightly1228-4-allbad', page);
  await closeAll();
};
