module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => { const t = new Date(); showDailySummaryPopup(t.getFullYear(), t.getMonth(), t.getDate()); }); await page.waitForTimeout(400);
  out.s7 = await page.evaluate(() => [new Date().getHours(), [...document.querySelectorAll('.next-step-body')].map(e=>e.textContent).filter(t=>/Clear answer/.test(t))]);
  await shot('nightly1229-7-redo', page);
  await closeAll();
  out.s7night = await page.evaluate(() => { Date.prototype.getHours = function () { return 22; }; const t = new Date(); return buildSummaryNextStepHtml(t.getFullYear(), t.getMonth(), t.getDate()).includes('Clear answer'); });
};
