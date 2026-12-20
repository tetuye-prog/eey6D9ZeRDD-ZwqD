module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => switchToCalendar('b'));
  await page.waitForTimeout(500);
  await page.evaluate(() => showEncouragement(() => {}));
  await page.waitForTimeout(300);
  out.title = await page.evaluate(() => document.getElementById('modalQuestion').textContent);
  out.text = await page.locator('.encourage-box').innerText();
  await shot('nightly1221-4-encourage');
  await closeAll();
};
