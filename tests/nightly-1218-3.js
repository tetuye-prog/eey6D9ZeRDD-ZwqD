module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => { showSettings(); });
  await page.waitForTimeout(400);
  out.toggleChecked = await page.locator('#optMorningPlanToggle').isChecked();
  await page.locator('#optMorningPlanToggle').scrollIntoViewIfNeeded();
  await shot('nightly1218-3-setting', page.locator('#modalOverlay .modal, #modalOverlay').first());
  out.goalWithOn = await page.evaluate(() => buildMorningGoalHtml().length > 0);
  await page.locator('#optMorningPlanToggle').evaluate(e => e.click());
  out.stored = await page.evaluate(() => localStorage.getItem('yesno:opt-morning-plan'));
  out.goalWithOff = await page.evaluate(() => buildMorningGoalHtml().length + buildMorningIfThenHtml().length);
  out.synced = await page.evaluate(() => 'yesno:opt-morning-plan' in collectAllSyncableData());
  await page.locator('#optMorningPlanToggle').evaluate(e => e.click());
  await closeAll();
};
