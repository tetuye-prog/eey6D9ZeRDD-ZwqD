module.exports = async ({ page, out, shot, closeAll }) => {
  // 今日(1/14)は確定済み。今日のマスを開いて Clear answer を押す
  await page.evaluate(() => { const c = document.querySelector('.day-cell.today, .day-cell[data-today="1"]'); c && c.click(); });
  await page.waitForTimeout(600);
  out.s2has = await page.evaluate(() => !!document.querySelector('#modalOverlay.active button[data-action="clear"]'));
  if (!out.s2has) return;
  const key = await page.evaluate(() => { const k = Object.keys(localStorage).filter(k => /^yesno:\d{4}-01$/.test(k))[0]; return k; });
  const before = await page.evaluate(k => JSON.parse(localStorage.getItem(k))['14'], key);
  await page.locator('button[data-action="clear"]').first().click();
  await page.waitForTimeout(300);
  out.s2first = await page.evaluate(() => ({ open: document.getElementById('modalOverlay').classList.contains('active'), txt: document.querySelector('button[data-action="clear"]').textContent }));
  out.s2kept = await page.evaluate(k => !!JSON.parse(localStorage.getItem(k))['14'], key);
  await shot('nightly0101-2-clear-armed', page);
  await page.waitForTimeout(3300);
  out.s2reset = await page.evaluate(() => document.querySelector('button[data-action="clear"]').textContent);
  await page.locator('button[data-action="clear"]').first().click();
  await page.locator('button[data-action="clear"]').first().click();
  await page.waitForTimeout(600);
  out.s2dbg = await page.evaluate(k => ({ open: document.getElementById('modalOverlay').classList.contains('active'), v: localStorage.getItem(k).slice(-80) , n: document.querySelectorAll('button[data-action=clear]').length}), key);
  out.s2cleared = await page.evaluate(k => { const m = JSON.parse(localStorage.getItem(k)); return !m['14'] || !m['14'].a || !!m['14'].p; }, key);
  await closeAll();
};
