module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => showSettings()); await page.waitForTimeout(400);
  out.exists = await page.locator('#optMilestoneToggle').count();
  out.defaultOn = await page.evaluate(() => optMilestoneToggle.checked);
  await page.evaluate(() => { optMilestoneToggle.scrollIntoView({ block: 'center' }); });
  await page.waitForTimeout(200);
  await shot('nightly1225-3-settings', page);
  await page.evaluate(() => optMilestoneToggle.click());
  out.stored = await page.evaluate(() => localStorage.getItem('yesno:opt-milestone-banners'));
  out.flagOff = await page.evaluate(() => getOptFlag(OPT_MILESTONE_KEY));
  await page.evaluate(() => localStorage.removeItem('yesno:opt-milestone-banners'));
  await closeAll();
};
