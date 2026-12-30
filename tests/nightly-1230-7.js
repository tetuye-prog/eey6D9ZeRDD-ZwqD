module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  out.s7_none = await page.evaluate(() => buildRewardLineHtml('tomorrow'));
  await page.evaluate(() => { showSettings(); });
  await page.waitForTimeout(250);
  await page.evaluate(() => { const i = document.getElementById('optRewardInput'); i.value = '好きなお茶をゆっくり1杯<b>'; i.dispatchEvent(new Event('input')); i.scrollIntoView({ block: 'center' }); });
  await shot('nightly1230-7-settings', page);
  out.s7_stored = await page.evaluate(() => localStorage.getItem('yesno:opt-reward-text'));
  await closeAll();
  await page.evaluate(() => { showTomorrowAskPopup(); });
  await page.waitForTimeout(250);
  out.s7_ask = await page.evaluate(() => { const r = document.querySelector('.reward-line'); return r && r.textContent; });
  await shot('nightly1230-7-ask', page);
  await closeAll();
  // 全部できた日: 今日の4つを良い答えにして再読み込みし、まとめに出ることを確認
  await page.evaluate(() => {
    const t = new Date(); const y = t.getFullYear(), m = t.getMonth(), d = t.getDate();
    ['a', 'b', 'c', 'd'].forEach(c => { const k = (c === 'a' ? 'yesno:' : 'yesno:' + c + ':') + y + '-' + String(m + 1).padStart(2, '0'); const o = JSON.parse(localStorage.getItem(k) || '{}'); o[d] = { a: c === 'b' ? 'no' : 'yes', t: 1 }; localStorage.setItem(k, JSON.stringify(o)); });
    localStorage.setItem('yesno:opt-reward-text', 'お茶');
  });
  await page.reload(); await page.waitForTimeout(1200);
  await page.evaluate(() => { const t = new Date(); showDailySummaryPopup(t.getFullYear(), t.getMonth(), t.getDate()); });
  await page.waitForTimeout(900);
  out.s7_perfect = await page.evaluate(() => { const r = document.querySelector('.daily-summary-top ~ .reward-line'); return r && r.textContent; });
  await shot('nightly1230-7-summary', page);
  await closeAll();
  await page.evaluate(() => localStorage.removeItem('yesno:opt-reward-text'));
};
