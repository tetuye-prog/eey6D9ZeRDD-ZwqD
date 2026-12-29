module.exports = async ({ page, out, shot, closeAll }) => {
  await page.evaluate(() => showSettings());
  await page.waitForTimeout(400);
  out.s2 = await page.evaluate(async () => { const a = document.getElementById('modalScrollArea') || modalScrollArea; a.scrollTop = 1500; a.dispatchEvent(new Event('scroll')); await new Promise(r => setTimeout(r, 100)); const b = document.getElementById('statsTopBtn'); return [!!b, b && b.classList.contains('visible')]; });
  await shot('nightly1230-2-settings-top', page);
  await closeAll();
};
