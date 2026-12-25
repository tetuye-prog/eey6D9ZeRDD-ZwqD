module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => { localStorage.setItem('yesno:opt-morning-splash', '1'); showMoodSplash(() => {}); }); await page.waitForTimeout(800);
  out.s7 = await page.evaluate(() => [...document.querySelectorAll('.next-step-title')].map(e => e.textContent));
  const box = page.locator('.next-step-box', { hasText: '曜日のコツ' });
  out.s7count = await box.count();
  if (out.s7count) { out.s7text = await box.innerText(); await box.scrollIntoViewIfNeeded(); }
  await shot('nightly1226-7-weekday', page);
  await closeAll();
};
