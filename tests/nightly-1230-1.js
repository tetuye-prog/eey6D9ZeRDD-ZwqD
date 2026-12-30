module.exports = async ({ page, out, shot, closeAll }) => {
  out.s1 = await page.evaluate(() => { const c = getComputedStyle(document.querySelector('.day-cell:not(.empty)')); return [c.userSelect || c.webkitUserSelect]; });
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot('nightly1230-1-cells', page);
};
