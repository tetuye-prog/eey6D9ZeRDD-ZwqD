module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => { const k = 'yesno:2026-12'; const o = JSON.parse(localStorage.getItem(k)); delete o[19]; delete o[20]; localStorage.setItem(k, JSON.stringify(o)); location.reload(); });
  await page.waitForTimeout(1500);
  const ph = async (day, label) => {
    await page.locator(`.day-cell[data-day="${day}"]`).click();
    await page.waitForTimeout(400);
    out['btns'+day] = await page.locator('#modalOverlay button').evaluateAll(l => l.map(e => e.textContent.trim().slice(0, 12)));
    out['q'+day] = await page.locator('#modalQuestion').textContent();
    await page.locator('#modalOverlay button', { hasText: label }).first().click({ timeout: 3000 });
    await page.waitForTimeout(700);
    return page.locator('#memoTextInput').getAttribute('placeholder');
  };
  out.good = await ph(19, 'No');
  await shot('nightly1222-7-good', page);
  await page.locator('#memoTextInput').fill('x'); await page.locator('#memoTextInput').blur();
  await page.locator('#modalOverlay button', { hasText: 'OK' }).first().click();
  await page.waitForTimeout(500); await closeAll();
  out.bad = await ph(20, 'Yes');
  await shot('nightly1222-7-bad', page);
  await page.locator('#memoTextInput').fill('y'); await page.locator('#memoTextInput').blur();
  await closeAll();
  await page.evaluate(() => { localStorage.setItem('yesno:opt-memo-hint', '0'); });
  await page.evaluate(() => { const k = 'yesno:2026-12'; const o = JSON.parse(localStorage.getItem(k)); delete o[20]; localStorage.setItem(k, JSON.stringify(o)); location.reload(); });
  await page.waitForTimeout(1500);
  out.off = await ph(20, 'Yes');
};
