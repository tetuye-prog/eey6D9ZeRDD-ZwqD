module.exports = async ({ page, out, shot, closeAll }) => {
  // 今日の全カレンダーを確定→リングが落ち着く
  await page.evaluate(() => {
    const t = new Date(); const d = t.getDate(); const m = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}`;
    EVERY_CAL.forEach(c => { const k = c === 'a' ? `yesno:${m}` : `yesno:${c}:${m}`; const o = JSON.parse(localStorage.getItem(k) || '{}'); o[d] = { a: goodAnswerFor(c), t: 1 }; localStorage.setItem(k, JSON.stringify(o)); });
    Object.keys(monthCache).forEach(k => delete monthCache[k]); render();
  });
  await page.waitForTimeout(500);
  out.allConfirmedClass = await page.locator('.day-cell.today.all-confirmed').count();
  out.ringDur = await page.evaluate(() => { const e = document.querySelector('.day-cell.today'); return e ? getComputedStyle(e, '::after').animationDuration : null; });
  out.glow = await page.evaluate(() => { const e = document.querySelector('.day-cell.today'); return e ? getComputedStyle(e).boxShadow : null; });
  await shot('nightly1224-1-today-ring', page);
};
