module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => { const t = new Date(); t.setDate(t.getDate() + 1); ALL_CALS.forEach(c => saveTomorrowPrediction(c, t, isGoodAnswer(c, 'yes') ? 'yes' : 'no')); });
  await page.evaluate(() => showTomorrowPredictionScreen());
  await page.waitForTimeout(1800);
  out.s6 = await page.evaluate(() => ({ stars: document.querySelectorAll('#modalBody .night-stars span').length, anim: getComputedStyle(document.querySelector('#modalBody .night-stars span')).animationName }));
  await shot('nightly0101-6-nightstars', page);
  await closeAll();
};
