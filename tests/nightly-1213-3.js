module.exports = async ({ page, out, closeAll, shot }) => {
  await closeAll();
  out.opts = await page.evaluate(() => { showSettings(); return !!document.getElementById('optNudgeToggle') && !!document.getElementById('optConfettiToggle'); });
  await page.locator('#optNudgeToggle').scrollIntoViewIfNeeded();
  await shot('nightly1213-3-settings', page.locator('#modalBody'));
  await page.evaluate(() => { document.getElementById('optNudgeToggle').click(); });
  out.nudgeStored = await page.evaluate(() => localStorage.getItem('yesno:opt-nudge'));
  out.syncExcluded = await page.evaluate(() => { const d = collectAllSyncableData(); return !('yesno:opt-nudge' in d) && !('yesno:opt-confetti' in d); });
  await page.evaluate(() => { document.getElementById('optNudgeToggle').click(); });
  await closeAll();
};
