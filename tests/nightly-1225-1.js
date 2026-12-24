module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => showBadges()); await page.waitForTimeout(300);
  const b = await page.locator('#modalClose').boundingBox();
  out.closeBtn = { w: Math.round(b.width), h: Math.round(b.height) };
  out.closeTapOk = b.height >= 44;
  await shot('nightly1225-1-close', page);
  await closeAll();
};
