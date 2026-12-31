module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => { showTomorrowAskPopup(); });
  await page.waitForTimeout(300);
  out.s4_chips = await page.evaluate(() => [...document.querySelectorAll('.tm-chip')].map(c => c.textContent.trim()));
  await shot('nightly1231-4-ask', page);
  await closeAll();
  out.s4_caption = await page.evaluate(() => { const t = new Date(); showDailySummaryPopup(t.getFullYear(), t.getMonth(), t.getDate()); const c = document.querySelector('.summary-caption'); return c && c.textContent; });
  await closeAll();
};
