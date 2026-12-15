module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showSettings());
  await page.waitForTimeout(300);
  await page.selectOption('#optGoalSelect', '90');
  out.stored = await page.evaluate(() => localStorage.getItem('yesno:opt-goal-pct'));
  out.excluded = await page.evaluate(() => !('yesno:opt-goal-pct' in collectAllSyncableData()));
  await page.locator('#optGoalSelect').scrollIntoViewIfNeeded();
  await shot('nightly1216-3-goal-setting', page.locator('#modalOverlay').first());
  out.morning = await page.evaluate(() => buildMorningGoalHtml().replace(/<[^>]+>/g, ''));
  await page.evaluate(() => localStorage.removeItem('yesno:opt-goal-pct'));
  out.summaryMonth = await page.evaluate(() => buildSummaryMonthHtml(2026, 11, 16).replace(/<[^>]+>/g, ' '));
  await closeAll();
};
