module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => { showUnifiedStatsPopup(); });
  await page.waitForTimeout(500);
  out.s5_text = await page.evaluate(() => { const s = document.getElementById('recordKeepSection'); return s && s.innerText; });
  await page.evaluate(() => document.getElementById('recordKeepSection').scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(400);
  await shot('nightly1230-5-stats', page);
  await closeAll();
};
