module.exports = async ({ page, out, shot }) => {
  out.perfectShadow = await page.evaluate(() => { const c = document.querySelector('.day-cell:has(.perfect-spark)'); return c ? getComputedStyle(c).boxShadow.slice(0, 60) : null; });
  out.sparkTitle = await page.locator('.perfect-spark').first().getAttribute('title');
  await shot('nightly1217-1-perfect-glow', page.locator('#daysGrid'));
};
