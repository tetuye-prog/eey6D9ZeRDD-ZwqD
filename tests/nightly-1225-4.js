module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => { showUnconfirmedPredictionPrompt(); }); await page.waitForTimeout(600);
  out.title = await page.evaluate(() => modalQuestion.textContent);
  out.text = await page.evaluate(() => (document.querySelector('#modalBody .modal-status') || {}).textContent);
  out.btn = await page.evaluate(() => (document.querySelector('[data-action="goto-unconfirmed"]') || {}).textContent);
  await shot('nightly1225-4-unconfirmed', page);
  await closeAll();
};
