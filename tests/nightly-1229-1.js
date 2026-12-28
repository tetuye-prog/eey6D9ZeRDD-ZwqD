module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  out.s1 = await page.evaluate(() => { const d = document.createElement('div'); d.className = 'next-step-box tomorrow-heads-up'; document.body.appendChild(d); const c = getComputedStyle(d); const r = [c.borderLeftWidth, c.borderLeftColor]; d.className = 'next-step-box'; const c2 = getComputedStyle(d); r.push(c2.borderLeftColor); d.remove(); return r; });
  await page.evaluate(() => { const cal = ALL_CALS[0]; const t = new Date(); showDailySummaryPopup && showDailySummaryPopup(t.getFullYear(), t.getMonth(), t.getDate()); }).catch(e => out.s1err = String(e).slice(0, 200));
  await page.waitForTimeout(500);
  await shot('nightly1229-1-summary', page);
  await closeAll();
};
