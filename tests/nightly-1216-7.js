module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => {
    getMonthData('b', 2026, 11)[16] = { a: 'yes', t: 1 };
    getMemoMonthData('b', 2026, 11)[9] = { confirmed: { text: '帰りにノンアル炭酸を買ったら、意外と満足できた' } };
  });
  out.html = await page.evaluate(() => buildSummaryGoodMemoHtml(2026, 11, 16).replace(/<[^>]+>/g, ' '));
  await page.evaluate(() => showDailySummaryPopup(2026, 11, 16));
  await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelector('.good-memo-box')?.scrollIntoView({ block: 'center' }));
  await shot('nightly1216-7-good-memo', page.locator('#modalOverlay').first());
  await closeAll();
};
