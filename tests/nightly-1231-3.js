module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  await page.evaluate(() => { showSettings(); });
  await page.waitForTimeout(300);
  out.s3_toggle = await page.evaluate(() => { const t = document.getElementById('optSummaryRestToggle'); return [!!t, t && t.checked]; });
  await page.evaluate(() => { const t = document.getElementById('optSummaryRestToggle'); t.scrollIntoView({ block: 'center' }); });
  await shot('nightly1231-3-settings', page);
  await page.evaluate(() => { const t = document.getElementById('optSummaryRestToggle'); t.checked = false; t.dispatchEvent(new Event('change')); });
  out.s3_stored = await page.evaluate(() => localStorage.getItem('yesno:opt-summary-rest'));
  await closeAll();
  const rest = async () => page.evaluate(() => { const t = new Date(); showDailySummaryPopup(t.getFullYear(), t.getMonth(), t.getDate()); return !!document.querySelector('.ds-rest'); });
  out.s3_restOff = await rest(); await closeAll();
  await page.evaluate(() => localStorage.setItem('yesno:opt-summary-rest', '1'));
  out.s3_restOn = await rest(); await closeAll();
  out.s3_syncExcluded = await page.evaluate(() => { const d = collectAllSyncableData(); const s = JSON.stringify(d); return !s.includes('opt-summary-rest') && !s.includes('opt-reward-text'); });
};
