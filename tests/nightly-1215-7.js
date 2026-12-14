module.exports = async ({ page, out, closeAll, shot }) => {
  out.before = await page.locator('.evening-hint').innerText().catch(() => 'none');
  await page.evaluate(() => { const n = new Date(); const o = getMonthData('d', n.getFullYear(), n.getMonth()); for (let i = 1; i <= 14; i++) o[i] = { a: 'yes', t: 1 }; delete o[15]; setOptFlag('yesno:opt-streak-guard', true); updateCrossCalendarSummary(); });
  await page.waitForTimeout(400);
  out.on = await page.locator('.evening-hint').innerText().catch(() => 'none');
  await shot('nightly1215-7-streak-guard', page.locator('#crossSummary'));
  await page.evaluate(() => { setOptFlag('yesno:opt-streak-guard', false); updateCrossCalendarSummary(); });
  await page.waitForTimeout(300);
  out.off = await page.locator('.evening-hint').innerText().catch(() => 'none');
  await page.evaluate(() => { setOptFlag('yesno:opt-streak-guard', true); });
};
