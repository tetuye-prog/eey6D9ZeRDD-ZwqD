module.exports = async ({ page, out, shot }) => {
  out.monthPerfect = await page.locator('.month-perfect').evaluateAll(l => l.map(e => e.textContent));
  await shot('nightly1216-1-month-perfect', page.locator('.nav').first());
};
