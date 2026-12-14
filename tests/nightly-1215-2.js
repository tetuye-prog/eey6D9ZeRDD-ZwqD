module.exports = async ({ page, out, shot }) => {
  const cell = page.locator('.day-cell:not(.empty):not(.future):not(.today)').first();
  const box = await cell.boundingBox();
  await page.mouse.move(box.x + 10, box.y + 10); await page.mouse.down();
  await page.waitForTimeout(250);
  out.pressedTransform = await cell.evaluate(e => getComputedStyle(e).transform);
  out.touchAction = await cell.evaluate(e => getComputedStyle(e).touchAction);
  await shot('nightly1215-2-press-feedback', page.locator('body'));
  await page.mouse.move(5, 5); await page.mouse.up();
  await page.waitForTimeout(300);
  await T.closeAll();
};
