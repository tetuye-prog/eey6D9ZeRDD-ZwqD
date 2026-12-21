module.exports = async ({ page, out, shot }) => {
  // つけ忘れの日を作る: 12/19 を My Mind から消す
  await page.evaluate(() => { const k = 'yesno:2026-12'; const o = JSON.parse(localStorage.getItem(k)); delete o[19]; delete o[20]; localStorage.setItem(k, JSON.stringify(o)); location.reload(); });
  await page.waitForTimeout(1500);
  out.missed = await page.locator('#daysGrid .missed-day').evaluateAll(l => l.map(e => e.dataset.day).join(','));
  await shot('nightly1222-1-missed', page.locator('#daysGrid'));
  await page.evaluate(() => localStorage.setItem('yesno:opt-missed-outline', '0'));
  await page.reload(); await page.waitForTimeout(1200);
  out.missedOff = await page.locator('#daysGrid .missed-day').count();
  await page.evaluate(() => localStorage.removeItem('yesno:opt-missed-outline'));
  // My Mind 非表示でも
  await page.evaluate(() => { try { setCalendarEnabled('a', false); } catch (e) { out.err = String(e); } });
  await page.waitForTimeout(600);
  out.hiddenActive = await page.evaluate(() => activeCal);
  out.hiddenMissed = await page.locator('#daysGrid .missed-day').count();
  await page.evaluate(() => setCalendarEnabled('a', true));
};
