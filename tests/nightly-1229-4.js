module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => { const t=new Date();t.setDate(t.getDate()+1);const k=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'); ALL_CALS.forEach(c => localStorage.removeItem('yesno:tomorrow-pred:' + c + ':' + k)); showTomorrowPredictionScreen(); });
  await page.waitForTimeout(300);
  const lines = [];
  for (let i = 0; i < 4; i++) {
    const l = await page.evaluate(() => (document.querySelector('.tm-today-line') || {}).textContent || '');
    const q = await page.evaluate(() => (document.querySelector('.predict-name') || {}).textContent || '');
    lines.push(q + ': ' + l);
    if (i === 1) await shot('nightly1229-4-line', page);
    const more = await page.evaluate(() => !!document.querySelector('button[data-tm-val]'));
    if (!more) break;
    await page.locator('button[data-tm-val]').first().evaluate(e => e.click()); await page.waitForTimeout(400);
  }
  out.s4lines = lines;
  await closeAll();
};
