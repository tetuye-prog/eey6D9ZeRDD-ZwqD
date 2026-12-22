module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => { const d = new Date(); showDailySummaryPopup(d.getFullYear(), d.getMonth(), d.getDate()); });
  await page.waitForTimeout(500);
  out.okLabel = (await page.locator('button[data-action=ok]').textContent()).trim();
  const r = await page.locator('button[data-action=ok]').boundingBox();
  out.okVisibleWithoutScroll = r.y + r.height <= 844;
  out.scrollable = await page.evaluate(() => { const a = document.getElementById('modalScrollArea'); return a.scrollHeight > a.clientHeight; });
  await shot('nightly1223-4-summary-ok', page);
  await page.locator('button[data-action=ok]').click();
  await page.waitForTimeout(400);
  out.nextPopup = await page.evaluate(() => modalQuestion.textContent);
  await closeAll();
  // 明日の予想がすべて入力済みなら OK のまま
  await page.evaluate(() => { const t = new Date(); t.setDate(t.getDate() + 1); ALL_CALS.forEach(c => saveTomorrowPrediction(c, t, goodAnswerFor(c))); });
  await page.evaluate(() => { const d = new Date(); showDailySummaryPopup(d.getFullYear(), d.getMonth(), d.getDate()); });
  await page.waitForTimeout(300);
  out.okLabelAllDone = (await page.locator('button[data-action=ok]').textContent()).trim();
  await closeAll();
};
