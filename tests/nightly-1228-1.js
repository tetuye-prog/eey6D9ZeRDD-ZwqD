module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => { const n = new Date(); showDailySummaryPopup(n.getFullYear(), n.getMonth(), n.getDate()); });
  await page.waitForTimeout(150);
  out.s1cls = await page.evaluate(() => [document.querySelector('.daily-summary-top').className, getComputedStyle(document.querySelector('.daily-summary-top')).animationName]);
  await page.waitForTimeout(800);
  await shot('nightly1228-1-medal-pop', page);
  await page.evaluate(() => document.documentElement.classList.add('calm'));
  out.s1calm = await page.evaluate(() => getComputedStyle(document.querySelector('.daily-summary-top')).animationName);
  await page.evaluate(() => document.documentElement.classList.remove('calm'));
};
