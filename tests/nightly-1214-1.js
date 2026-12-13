module.exports = async ({ page, out, shot }) => {
  out.done = await page.locator('.cross-jump.cj-done').count();
  await shot('nightly1214-1-today-done', page.locator('#crossSummary'));
};
