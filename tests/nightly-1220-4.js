module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showTomorrowAskPopup());
  await page.waitForTimeout(400);
  out.askLine0 = await page.locator('.tm-ask-line').innerText();
  out.btn0 = await page.locator('[data-tm-open]').innerText();
  await shot('nightly1220-4-tomorrow-ask-0', page.locator('#modalBody'));
  await closeAll();
  await page.evaluate(() => { const t = new Date(); t.setDate(t.getDate() + 1); saveTomorrowPrediction('a', t, 'no'); showTomorrowAskPopup(); });
  await page.waitForTimeout(400);
  out.askLine1 = await page.locator('.tm-ask-line').innerText();
  out.btn1 = await page.locator('[data-tm-open]').innerText() + ' / ' + await page.locator('[data-tm-no]').innerText();
  await shot('nightly1220-4-tomorrow-ask-1', page.locator('#modalBody'));
  await closeAll();
};
