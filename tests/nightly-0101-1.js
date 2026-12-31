module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showDailySummaryPopup(2027, 0, 14));
  await page.waitForTimeout(800);
  out.s1 = await page.evaluate(() => { const g = document.querySelector('.daily-summary-row.good'), b = document.querySelector('.daily-summary-row:not(.good):not(.pending)'); return { good: g && getComputedStyle(g).boxShadow !== 'none', bad: b && getComputedStyle(b).boxShadow === 'none' }; });
  await page.evaluate(() => { const r = document.querySelector('.daily-summary'); r && r.scrollIntoView({ block: 'center' }); });
  await shot('nightly0101-1-summary', page);
  await closeAll();
};
