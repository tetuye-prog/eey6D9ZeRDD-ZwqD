module.exports = async ({ page, out, closeAll, shot }) => {
  await page.evaluate(() => showMoodSplash(() => {}));
  out.goal = await page.locator('.mood-splash .next-step-box').allInnerTexts();
  await shot('nightly1214-7-morning-goal', page.locator('#modalBody'));
  await closeAll();
  await page.evaluate(() => localStorage.setItem('yesno:opt-nudge', '0'));
  await page.evaluate(() => showMoodSplash(() => {}));
  out.off = await page.locator('.mood-splash .next-step-box').count();
  await page.evaluate(() => localStorage.setItem('yesno:opt-nudge', '1'));
  await closeAll();
};
