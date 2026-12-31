module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showSettings());
  await page.waitForTimeout(500);
  out.s3 = await page.evaluate(() => { const e = document.getElementById('optNudgeWeekdayToggle'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const before = e.checked; e.click(); return [before, e.checked, localStorage.getItem('yesno:opt-nudge-weekday')]; });
  await shot('nightly0101-3-setting', page);
  out.s3sync = await page.evaluate(() => Object.keys(collectAllSyncableData()).includes('yesno:opt-nudge-weekday'));
  await page.evaluate(() => localStorage.removeItem('yesno:opt-nudge-weekday'));
  await closeAll();
};
