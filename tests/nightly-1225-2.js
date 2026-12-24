module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => { switchToCalendar('b'); openModal(22); }); await page.waitForTimeout(500);
  out.btns = await page.evaluate(() => [...document.querySelectorAll('#modalBody button')].map(b => b.className + ':' + b.textContent.trim()).slice(0, 6));
  await page.locator('#modalBody .modal-yes').first().click().catch(() => {}); await page.waitForTimeout(600);
  out.hasMemoInput = await page.evaluate(() => !!document.getElementById('memoTextInput'));
  if (out.hasMemoInput) {
    await page.evaluate(() => attemptCloseModal()); await page.waitForTimeout(200);
    out.err = await page.evaluate(() => document.getElementById('memoRequiredError').textContent);
    out.shake = await page.evaluate(() => document.getElementById('memoTextInput').classList.contains('memo-need-shake'));
    await shot('nightly1225-2-memoneed', page);
  }
  await closeAll();
};
