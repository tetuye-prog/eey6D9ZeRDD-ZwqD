module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => { try { localStorage.removeItem('yesno:today-pledge'); } catch (e) {} });
  const html = await page.evaluate(() => buildMorningPledgeHtml());
  out.s4chips = (html.match(/pledge-chip/g) || []).length;
  await page.evaluate((h) => { modalQuestion.textContent = "How's today feeling?"; modalBody.innerHTML = h; modalOverlay.classList.add('active'); }, html);
  await page.waitForTimeout(300);
  out.s4grid = await page.evaluate(() => getComputedStyle(document.querySelector('.pledge-chips')).gridTemplateColumns);
  out.s4h = await page.evaluate(() => document.querySelector('.pledge-chip').getBoundingClientRect().height);
  await page.evaluate(() => document.querySelector('.pledge-chip').click());
  await page.waitForTimeout(300);
  out.s4sel = await page.evaluate(() => document.querySelectorAll('.pledge-chip.selected').length);
  await shot('nightly1227-4-pledge-grid', page);
  await closeAll();
};
