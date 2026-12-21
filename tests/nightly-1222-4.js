module.exports = async ({ page, out, shot, closeAll }) => {
  // 12/21: My Mind=良い(予想なし) → 予想→確定の記録を作る
  await page.evaluate(() => {
    const k = 'yesno:2026-12'; const o = JSON.parse(localStorage.getItem(k));
    o[21] = { a: 'no', t: 1, op: 'no' }; localStorage.setItem(k, JSON.stringify(o));
    const kc = 'yesno:c:2026-12'; const c = JSON.parse(localStorage.getItem(kc));
    c[21] = { a: 'yes', t: 1, op: 'no' }; localStorage.setItem(kc, JSON.stringify(c));
    const kb = 'yesno:b:2026-12'; const b = JSON.parse(localStorage.getItem(kb));
    b[21] = { a: 'yes', t: 1, op: 'yes' }; localStorage.setItem(kb, JSON.stringify(b));
    location.reload();
  });
  await page.waitForTimeout(1500);
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 21));
  await page.waitForTimeout(500);
  out.boxes = await page.locator('#modalBody .next-step-title').allTextContents();
  await shot('nightly1222-4-summary', page);
  await closeAll();
  await page.evaluate(() => { localStorage.setItem('yesno:opt-summary-compact', '1'); showDailySummaryPopup(2026, 11, 21); });
  out.compactBoxes = await page.locator('#modalBody .next-step-title').allTextContents();
  await closeAll();
  await page.evaluate(() => { localStorage.removeItem('yesno:opt-summary-compact'); setCalendarEnabled(false); showDailySummaryPopup(2026, 11, 21); });
  out.hiddenC = await page.locator('#modalBody .next-step-body').allTextContents();
  await page.evaluate(() => setCalendarEnabled(true));
};
