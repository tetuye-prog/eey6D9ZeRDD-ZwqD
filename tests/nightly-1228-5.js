module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  out.s5fallback = await page.evaluate(() => weekStartStats());
  await page.evaluate(() => {
    const n = new Date(); const mon0 = new Date(n.getFullYear(), n.getMonth(), n.getDate() - ((n.getDay() + 6) % 7));
    for (let k = 1; k <= 12; k += 2) { // 1つおきの週の月曜と火曜を崩す(火曜以降の割合も下げる)
      for (let i = 0; i < 3; i++) { const d = new Date(mon0.getFullYear(), mon0.getMonth(), mon0.getDate() - 7 * k + i);
        ['a','b','c','d'].forEach(c => { getMonthData(c, d.getFullYear(), d.getMonth())[d.getDate()] = { a: isGoodAnswer(c, 'yes') ? 'no' : 'yes', t: 1 }; }); }
    }
  });
  out.s5stats = await page.evaluate(() => weekStartStats());
  await page.evaluate(() => showUnifiedStatsPopup()); await page.waitForTimeout(400);
  out.s5html = await page.evaluate(() => document.getElementById('weekStartSection').innerText.slice(0, 300));
  await page.locator('#weekStartSection').scrollIntoViewIfNeeded();
  await shot('nightly1228-5-week-start', page);
  await closeAll();
};
