module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showMoodSplash(() => closeModal()));
  await page.waitForTimeout(500);
  out.nudgeTappable = await page.locator('[data-nudge-cal]').count();
  out.nudgeGo = await page.locator('.nudge-go').innerText().catch(() => 'none');
  await shot('nightly1220-2-nudge-tap', page.locator('.next-step-box').first());
  await page.locator('[data-nudge-cal]').first().click();
  await page.waitForTimeout(900);
  out.afterTap = await page.evaluate(() => ({ active: activeCal, modal: document.getElementById('modalOverlay').classList.contains('active'), q: document.getElementById('modalQuestion') && document.getElementById('modalQuestion').textContent }));
  await shot('nightly1220-2-after-tap', null);
  await closeAll();
};
