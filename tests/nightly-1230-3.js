module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showSettings());
  await page.waitForTimeout(400);
  out.s3 = await page.evaluate(() => { const e = document.getElementById('optConfettiSpecialToggle'); e.scrollIntoView({block:'center'}); const before = e.checked; e.click(); return [before, e.checked, localStorage.getItem('yesno:opt-confetti-special')]; });
  await shot('nightly1230-3-setting', page);
  out.s3sync = await page.evaluate(() => Object.keys(collectAllSyncableData()).includes('yesno:opt-confetti-special'));
  await page.evaluate(() => localStorage.removeItem('yesno:opt-confetti-special'));
  await closeAll();
};
