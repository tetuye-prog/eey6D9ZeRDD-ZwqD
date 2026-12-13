module.exports = async ({ page, out, closeAll, shot }) => {
  await closeAll();
  await page.evaluate(() => showMoodSplash(() => {}));
  out.nudge = await page.locator('.mood-splash .next-step-box').innerText().catch(() => 'NONE');
  out.log = await page.evaluate(() => localStorage.getItem('yesno:nudge-log'));
  await shot('nightly1213-7-morning-nudge', page.locator('#modalBody'));
  await closeAll();
  await page.evaluate(() => localStorage.setItem('yesno:opt-nudge', '0'));
  await page.evaluate(() => showMoodSplash(() => {}));
  out.nudgeOff = await page.locator('.mood-splash .next-step-box').count();
  await page.evaluate(() => localStorage.setItem('yesno:opt-nudge', '1'));
  out.syncExcluded = await page.evaluate(() => !('yesno:nudge-log' in collectAllSyncableData()));
  await closeAll();
};
module.exports.weak = null;
const base = module.exports;
module.exports = async (T) => {
  await base(T);
  const { page, out, closeAll } = T;
  await page.evaluate(() => { [[10, 29], [10, 22], [10, 15], [10, 8], [11, 6]].forEach(([m, d]) => { getMonthData('b', 2026, m)[d] = { a: 'yes', t: 1 }; }); showMoodSplash(() => {}); });
  out.nudgeWeak = await page.locator('.mood-splash .next-step-box').innerText().catch(() => 'NONE');
  await closeAll();
};
