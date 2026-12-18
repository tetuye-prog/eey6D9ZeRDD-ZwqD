module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showSettings());
  await page.waitForTimeout(400);
  out.toggles = await page.evaluate(() => ['optMonthBarToggle', 'optNextChipToggle'].map(id => !!document.getElementById(id)));
  await page.evaluate(() => document.getElementById('optMonthBarToggle').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(200);
  await page.screenshot({ path: 'docs/auto-screenshots/nightly1219-3-settings-390.png' });
  await page.evaluate(() => { const t = document.getElementById('optMonthBarToggle'); t.checked = false; t.dispatchEvent(new Event('change')); });
  out.barHiddenWhenOff = await page.evaluate(() => document.getElementById('monthBar').style.display === 'none');
  out.storedOff = await page.evaluate(() => localStorage.getItem('yesno:opt-month-bar'));
  await page.evaluate(() => { const t = document.getElementById('optMonthBarToggle'); t.checked = true; t.dispatchEvent(new Event('change')); });
  out.barBack = await page.evaluate(() => document.getElementById('monthBar').style.display !== 'none');
  await closeAll();
};
