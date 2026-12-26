module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => showChallengeOutcomeMessage(false, 5, 120, 'd')); await page.waitForTimeout(600);
  out.s7text = await page.evaluate(() => document.querySelector('.level-up-overlay').innerText.replace(/\n/g, ' | '));
  await shot('nightly1227-7-challenge-pause', page);
  await page.evaluate(() => document.querySelectorAll('.level-up-overlay').forEach(e => e.remove()));
  out.s7noFailedWord = await page.evaluate(() => !document.body.innerText.includes('Challenge Failed'));
};
