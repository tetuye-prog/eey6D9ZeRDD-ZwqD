module.exports = async ({ page, out, closeAll, shot }) => {
  await closeAll();
  // 12/1 は全部できた日(4の倍数以外)
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 1));
  await page.waitForTimeout(400);
  out.perfect = await page.evaluate(() => isPerfectDay(2026, 11, 1));
  out.confetti = await page.locator('.coin-burst .coin-particle').count();
  await shot('nightly1213-6-confetti');
  await closeAll();
  await page.waitForTimeout(3000);
  await page.evaluate(() => localStorage.setItem('yesno:opt-confetti', '0'));
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 1));
  await page.waitForTimeout(300);
  out.confettiOff = await page.locator('.coin-burst .coin-particle').count();
  await page.evaluate(() => localStorage.setItem('yesno:opt-confetti', '1'));
  await closeAll();
};
