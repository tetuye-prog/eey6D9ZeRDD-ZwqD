module.exports = async ({ page, out, shot, closeAll }) => {
  const t = await page.evaluate(() => { const n = new Date(); return [n.getFullYear(), n.getMonth(), n.getDate()]; });
  // 今日: My Mind=良い, Alcohol=悪い(yes), Exercise=良い, Challenge=悪い → 2/4
  await page.evaluate(([y, m, d]) => {
    const mk = `${y}-${String(m + 1).padStart(2, '0')}`;
    const set = (c, v) => { const k = c === 'a' ? `yesno:${mk}` : `yesno:${c}:${mk}`; const o = JSON.parse(localStorage.getItem(k) || '{}'); o[d] = { a: v, t: 1 }; localStorage.setItem(k, JSON.stringify(o)); };
    set('a', 'yes'); set('b', 'yes'); set('c', 'yes'); set('d', 'no');
    Object.keys(monthCache).forEach(k => delete monthCache[k]);
    showDailySummaryPopup(y, m, d);
  }, t);
  await page.waitForTimeout(400);
  out.caption2 = await page.locator('.summary-caption').innerText();
  await shot('nightly1224-4-summary-caption', page);
  await page.evaluate(([y, m, d]) => { const mk = `${y}-${String(m + 1).padStart(2, '0')}`; ['a','b','c','d'].forEach(c => { const k = c === 'a' ? `yesno:${mk}` : `yesno:${c}:${mk}`; const o = JSON.parse(localStorage.getItem(k)); o[d] = { a: isGoodAnswer(c, 'yes') ? 'no' : 'yes', t: 1 }; localStorage.setItem(k, JSON.stringify(o)); }); Object.keys(monthCache).forEach(k => delete monthCache[k]); closeModal(); setTimeout(() => showDailySummaryPopup(y, m, d), 500); }, t);
  await page.waitForTimeout(900);
  out.captionAllBad = await page.locator('.summary-caption').innerText();
  await closeAll();
};
