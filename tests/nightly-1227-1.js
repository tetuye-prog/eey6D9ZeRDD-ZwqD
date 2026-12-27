module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(120);
  out.s1midOpacity = await page.evaluate(() => { const s = document.querySelectorAll('.stats-section'); return [...s].slice(0, 5).map(e => (+getComputedStyle(e).opacity).toFixed(2)); });
  await page.waitForTimeout(900);
  out.s1endOpacity = await page.evaluate(() => [...document.querySelectorAll('.stats-section')].every(e => getComputedStyle(e).opacity === '1'));
  await shot('nightly1227-1-stats-fade', page);
  await closeAll();
};
