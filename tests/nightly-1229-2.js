module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => { ALL_CALS.forEach(c => localStorage.removeItem('yesno:tomorrow-pred:' + c + ':' + (()=>{const t=new Date();t.setDate(t.getDate()+1);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');})())); showTomorrowPredictionScreen(); });
  await page.waitForTimeout(300);
  out.s2step1 = await page.evaluate(() => document.querySelector('.modal-status').textContent);
  const btn = page.locator('button[data-tm-val]').first();
  await btn.evaluate(e => { e.click(); e.click(); });
  out.s2picked = await page.evaluate(() => !!document.querySelector('.tm-picked'));
  await page.waitForTimeout(500);
  await shot('nightly1229-2-next', page);
  await page.waitForTimeout(500);
  out.s2step2 = await page.evaluate(() => document.querySelector('.modal-status').textContent);
  await closeAll();
};
