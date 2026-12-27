module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(900);
  const h0 = await page.evaluate(() => document.getElementById('lifetimeSection').offsetHeight);
  await page.locator('#lifetimeSection .stats-section-title').click();
  await page.locator('#rolling30Section .stats-section-title').click();
  await page.waitForTimeout(200);
  out.s2folded = await page.evaluate(() => [document.getElementById('lifetimeSection').offsetHeight, document.getElementById('lifetimeSection').classList.contains('collapsed')]);
  out.s2h0 = h0;
  await page.evaluate(() => document.getElementById('lifetimeSection').scrollIntoView());
  await shot('nightly1227-2-fold', page);
  await page.locator('#statsJump button[data-jump="streakRecordsSection"]').click();
  await page.locator('#lifetimeSection .stats-section-title').click();
  await page.waitForTimeout(200);
  out.s2reopen = await page.evaluate(() => document.getElementById('lifetimeSection').classList.contains('collapsed'));
  await closeAll();
};
