module.exports = async ({ page, out, shot, closeAll }) => {
  // 予想(op)ありの日を作る: Calendar/Alcohol/Exerciseの12/1〜12/12を「予想あり」にする
  await page.evaluate(() => {
    ['a','b','c'].forEach(c => {
      const k = c === 'a' ? 'yesno:2026-12' : `yesno:${c}:2026-12`; const o = JSON.parse(localStorage.getItem(k));
      for (let d = 1; d <= 12; d++) if (o[d]) o[d].op = o[d].a;
      localStorage.setItem(k, JSON.stringify(o));
    });
  });
  await page.reload(); await page.waitForTimeout(2500); await closeAll();
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(500);
  out.text = await page.locator('#predictLinkSection').innerText();
  await page.locator('#predictLinkSection').scrollIntoViewIfNeeded();
  await shot('nightly1221-5-predict-link', page.locator('#predictLinkSection'));
  await closeAll();
};
