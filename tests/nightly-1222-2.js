module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => { const k = 'yesno:2026-12'; const o = JSON.parse(localStorage.getItem(k)); delete o[19]; delete o[20]; localStorage.setItem(k, JSON.stringify(o)); location.reload(); });
  await page.waitForTimeout(1500);
  await page.locator('.day-cell[data-day="19"]').click();
  await page.waitForTimeout(500);
  out.step1 = await page.locator('#modalOverlay button').evaluateAll(l => l.map(e => e.textContent.trim().slice(0, 12)));
  const no = page.locator('#modalOverlay button', { hasText: 'No' });
  if (await no.count()) { await no.first().click(); await page.waitForTimeout(900); }
  await page.locator('#memoTextInput').fill('先にやることを決めた');
  await page.locator('#memoTextInput').blur();
  await page.locator('#modalOverlay button', { hasText: 'OK' }).first().click();
  await page.waitForTimeout(900);
  if (await page.locator('#modalOverlay.active').count()) await closeAll();
  await page.waitForTimeout(1400);
  out.chip = await page.locator('#nextCalChip').textContent().catch(() => null);
  await shot('nightly1222-2-chip', page);
  await page.locator('#nextCalChip').click();
  await page.waitForTimeout(600);
  out.opened = await page.locator('#modalDate').textContent();
};
