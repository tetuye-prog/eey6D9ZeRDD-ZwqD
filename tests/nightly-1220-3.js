module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showSettings());
  await page.waitForTimeout(500);
  out.hasToggles = [await page.locator('#optWeekRibbonToggle').count(), await page.locator('#optSummaryCompactToggle').count()];
  await page.locator('#optSummaryCompactToggle').scrollIntoViewIfNeeded();
  await shot('nightly1220-3-setting', page.locator('#optSummaryCompactToggle').locator('xpath=ancestor::div[contains(@class,"settings-row")]/following-sibling::div[1]'));
  await page.screenshot({ path: 'docs/auto-screenshots/nightly1220-3-setting-full-390.png' });
  await page.locator('#optWeekRibbonToggle').evaluate(e => e.click());
  await page.waitForTimeout(300);
  await closeAll();
  out.ribbonsOff = await page.locator('.week-ribbon:visible').count();
  await page.evaluate(() => localStorage.setItem('yesno:opt-week-ribbon', '1'));
  // 普通 vs コンパクトのまとめ
  const len = async () => page.evaluate(() => { showDailySummaryPopup(2026, 11, 20); return document.getElementById('modalBody').innerText.length; });
  await page.evaluate(() => localStorage.setItem('yesno:opt-summary-compact', '0'));
  out.summaryNormalLen = await len(); await closeAll();
  await page.evaluate(() => localStorage.setItem('yesno:opt-summary-compact', '1'));
  out.summaryCompactLen = await len();
  await shot('nightly1220-3-compact-summary', null);
  await closeAll();
  await page.evaluate(() => localStorage.setItem('yesno:opt-summary-compact', '0'));
};
