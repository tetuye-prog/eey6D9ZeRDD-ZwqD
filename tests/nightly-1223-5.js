module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(500);
  out.chips = await page.locator('#statsJump button').allTextContents();
  await page.locator('#statsJump button', { hasText: '月ごと' }).click();
  await page.waitForTimeout(900);
  const pos = await page.evaluate(() => { const a = document.getElementById('modalScrollArea').getBoundingClientRect(); const t = document.getElementById('monthRatesSection').getBoundingClientRect(); return { scrolled: document.getElementById('modalScrollArea').scrollTop, topOffset: Math.round(t.top - a.top) }; });
  out.pos = pos;
  out.chipStillVisible = await page.evaluate(() => { const a = document.getElementById('modalScrollArea').getBoundingClientRect(); const c = document.getElementById('statsJump').getBoundingClientRect(); return Math.abs(c.top - a.top) < 40; });
  await shot('nightly1223-5-stats-jump', page);
  await page.locator('#statsJump button', { hasText: 'ポイント' }).click();
  await page.waitForTimeout(900);
  out.pointsReached = await page.evaluate(() => { const a = document.getElementById('modalScrollArea').getBoundingClientRect(); const t = document.getElementById('pointsSection').getBoundingClientRect(); return t.top < a.bottom; });
  await closeAll();
};
