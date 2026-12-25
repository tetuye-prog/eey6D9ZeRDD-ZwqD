module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => { const n = new Date(); showDailySummaryPopup(n.getFullYear(), n.getMonth(), n.getDate()); }); await page.waitForTimeout(500);
  out.s4rest = await page.locator('.ds-rest').count();
  out.s4text = out.s4rest ? await page.locator('.ds-rest').innerText() : '';
  await shot('nightly1226-4-summary-rest', page);
  await closeAll();
};
