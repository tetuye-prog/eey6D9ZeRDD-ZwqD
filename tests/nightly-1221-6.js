module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showMoodSplash(() => closeModal()));
  await page.waitForTimeout(400);
  out.season = await page.locator('.season-box').innerText().catch(() => 'none');
  await shot('nightly1221-6-season', page.locator('#modalBody'));
  await closeAll();
  await page.evaluate(() => localStorage.setItem('yesno:opt-season', '0'));
  await page.evaluate(() => showMoodSplash(() => closeModal()));
  await page.waitForTimeout(300);
  out.seasonOff = await page.locator('.season-box').count();
  await closeAll();
  await page.evaluate(() => localStorage.setItem('yesno:opt-season', '1'));
};
