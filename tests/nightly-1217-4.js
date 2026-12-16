module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => { showTomorrowPredictionScreen(); });
  await page.waitForTimeout(300);
  for (let i = 0; i < 4; i++) {
    const good = ['no', 'no', 'yes', 'yes'][i], bad = ['yes', 'no', 'yes', 'yes'][i];
    // 1つ目(Calendar)だけ「悪い方」を選ぶ
    await page.locator(`[data-tm-val="${i === 0 ? 'yes' : good}"]`).first().click();
    await page.waitForTimeout(250);
  }
  out.recap = await page.locator('.next-step-box').allInnerTexts();
  await shot('nightly1217-4-tomorrow-recap', page.locator('#modalBody'));
  await closeAll();
};
