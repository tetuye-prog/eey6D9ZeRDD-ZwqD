module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => { EVERY_CAL.forEach(c => { Object.keys(localStorage).filter(k => k.startsWith('yesno:tomorrow-pred:')).forEach(k => localStorage.removeItem(k)); }); showTomorrowAskPopup(); });
  await page.waitForTimeout(300);
  out.btns = await page.locator('#modalBody .modal-buttons button').allTextContents();
  await shot('nightly1224-2-ask', page);
  await page.locator('[data-tm-allgood]').click();
  await page.waitForTimeout(400);
  out.preds = await page.evaluate(() => { const t = new Date(); t.setDate(t.getDate() + 1); return ALL_CALS.map(c => c + ':' + getTomorrowPrediction(c, t) + ':' + goodAnswerFor(c)); });
  out.recapText = (await page.locator('#modalBody').innerText()).slice(0, 200);
  await shot('nightly1224-2-recap', page);
  await closeAll();
};
