module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  // 今日のマス→確定メモ欄(入力欄)にフォーカスしたとき、欄が画面内に寄る
  await page.evaluate(() => { const o = document.getElementById('modalOverlay'); const ta = document.createElement('textarea'); ta.id = 'tmpTa'; ta.style.cssText = 'display:block;margin-top:1200px;width:90%'; document.getElementById('modalBody').innerHTML = '<div style="height:1200px"></div>'; document.getElementById('modalBody').appendChild(ta); o.classList.add('active'); });
  await page.waitForTimeout(200);
  await page.evaluate(() => document.getElementById('tmpTa').focus());
  await page.waitForTimeout(1200);
  out.s2 = await page.evaluate(() => { const r = document.getElementById('tmpTa').getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, inView: r.top >= 0 && r.bottom <= innerHeight }; });
  await closeAll();
};
