module.exports = async ({ page, out, shot, closeAll }) => {
  // 昨日(12/20)のAlcoholを未記録にして、朝の画面の「＋」から記録を開けるか確認
  await page.evaluate(() => {
    const k = 'yesno:b:2026-12'; const o = JSON.parse(localStorage.getItem(k)); delete o[20]; localStorage.setItem(k, JSON.stringify(o));
  });
  await page.reload(); await page.waitForTimeout(2500);
  await closeAll();
  await page.evaluate(() => showMoodSplash(() => closeModal()));
  await page.waitForTimeout(400);
  out.tapChips = await page.locator('.yr-tap').count();
  await shot('nightly1221-2-yesterday-plus', page.locator('#modalBody'));
  await page.locator('.yr-tap').first().click();
  await page.waitForTimeout(900);
  out.activeCal = await page.evaluate(() => activeCal);
  out.modalOpen = await page.evaluate(() => document.getElementById('modalOverlay').classList.contains('active'));
  out.modalDate = await page.evaluate(() => document.getElementById('modalDate').textContent + '|' + document.getElementById('modalQuestion').textContent);
  await shot('nightly1221-2-yesterday-opened');
  await closeAll();
};
