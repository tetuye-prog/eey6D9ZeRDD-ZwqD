module.exports = async ({ page, out, closeAll, shot }) => {
  await closeAll();
  // 12/12 はBが崩れた日。まとめを表示
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 12));
  out.nextStep = await page.locator('.next-step-box').innerText().catch(() => 'NONE');
  await shot('nightly1213-4-summary', page.locator('#modalBody'));
  await closeAll();
  await page.evaluate(() => localStorage.setItem('yesno:opt-nudge', '0'));
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 12));
  out.nextStepOff = await page.locator('.next-step-box').count();
  await page.evaluate(() => localStorage.setItem('yesno:opt-nudge', '1'));
  await closeAll();
};
