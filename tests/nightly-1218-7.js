module.exports = async ({ page, out, shot, closeAll }) => {
  out.line = await page.evaluate(() => { const h = buildMorningLastWeekHtml(); const d = document.createElement('div'); d.innerHTML = h; return d.textContent; });
  await page.evaluate(() => showMoodSplash(() => {}));
  await page.waitForTimeout(400);
  await page.locator('.mood-splash').evaluate(el => { const b = el.closest('.modal, #modalBody') || el.parentElement; });
  await page.evaluate(() => { const box = [...document.querySelectorAll('.next-step-box')].find(x => x.textContent.includes('先週の同じ曜日')); if (box) box.scrollIntoView({ block: 'center' }); });
  await page.waitForTimeout(300);
  out.inSplash = await page.evaluate(() => document.querySelector('.mood-splash').textContent.includes('先週の同じ曜日'));
  await shot('nightly1218-7-last-week', page.locator('#modalOverlay'));
  await closeAll();
};
