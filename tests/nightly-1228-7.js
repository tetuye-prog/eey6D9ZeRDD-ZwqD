module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  const mk = () => page.evaluate(() => { const n = new Date(); const mon0 = new Date(n.getFullYear(), n.getMonth(), n.getDate() - ((n.getDay() + 6) % 7));
    for (let k = 1; k <= 12; k += 2) for (let i = 0; i < 3; i++) { const d = new Date(mon0.getFullYear(), mon0.getMonth(), mon0.getDate() - 7 * k + i);
      ['a','b','c','d'].forEach(c => { getMonthData(c, d.getFullYear(), d.getMonth())[d.getDate()] = { a: isGoodAnswer(c, 'yes') ? 'no' : 'yes', t: 1 }; }); } });
  out.s7without = await page.evaluate(() => { const n = new Date(); return buildSummaryMondayHtml(n.getFullYear(), n.getMonth(), n.getDate()).length; });
  await mk();
  out.s7suppressed = await page.evaluate(() => { const n = new Date(); return buildSummaryMondayHtml(n.getFullYear(), n.getMonth(), n.getDate()).length; });
  await page.evaluate(() => { window.__orig = buildSummaryTomorrowHtml; buildSummaryTomorrowHtml = () => ''; });
  out.s7day = await page.evaluate(() => new Date().getDay());
  await page.evaluate(() => { const n = new Date(); showDailySummaryPopup(n.getFullYear(), n.getMonth(), n.getDate()); }); await page.waitForTimeout(500);
  out.s7box = await page.evaluate(() => { const b = [...document.querySelectorAll('.next-step-title')].find(e => e.textContent.includes('🌅')); return b ? b.parentElement.innerText : null; });
  await page.evaluate(() => { const b = [...document.querySelectorAll('.next-step-title')].find(e => e.textContent.includes('🌅')); b && b.scrollIntoView(); });
  await shot('nightly1228-7-monday', page);
  await closeAll();
};
