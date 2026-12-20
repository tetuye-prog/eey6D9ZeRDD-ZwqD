module.exports = async ({ page, out, shot, closeAll }) => {
  // 月曜(今日)では出ない
  await page.evaluate(() => showMoodSplash(() => closeModal()));
  await page.waitForTimeout(300);
  out.mondayCount = await page.locator('.weekend-box').count();
  await closeAll();
  // 金曜に差し替えて確認(Dateを差し替え)
  const r = await page.evaluate(() => {
    const RealDate = Date; const fixed = new RealDate('2026-12-18T08:30:00+09:00').getTime();
    class FD extends RealDate { constructor(...a) { if (a.length) super(...a); else super(fixed); } static now() { return fixed; } }
    window.Date = FD;
    // 平日はできる・土日は崩れるデータを直近8週に作る
    const key = (c, m) => c === 'a' ? `yesno:${m}` : `yesno:${c}:${m}`;
    const o = JSON.parse(localStorage.getItem(key('b', '2026-12')) || '{}'), n = JSON.parse(localStorage.getItem(key('b', '2026-11')) || '{}');
    const fill = (obj, y, m) => { for (let d = 1; d <= 31; d++) { const dt = new RealDate(y, m, d); if (dt.getMonth() !== m) break; obj[d] = { a: (dt.getDay() === 0 || dt.getDay() === 6) ? 'yes' : 'no', t: 1 }; } };
    fill(o, 2026, 11); fill(n, 2026, 10);
    localStorage.setItem(key('b', '2026-12'), JSON.stringify(o)); localStorage.setItem(key('b', '2026-11'), JSON.stringify(n));
    return true;
  });
  await page.reload(); await page.waitForTimeout(2500); await closeAll();
  await page.evaluate(() => { const RealDate = Date; const fixed = new RealDate('2026-12-18T08:30:00+09:00').getTime();
    class FD extends RealDate { constructor(...a) { if (a.length) super(...a); else super(fixed); } static now() { return fixed; } } window.Date = FD; });
  await page.evaluate(() => showMoodSplash(() => closeModal()));
  await page.waitForTimeout(400);
  out.fridayText = await page.locator('.weekend-box').innerText().catch(() => 'none');
  await shot('nightly1221-7-weekend', page.locator('#modalBody'));
  await closeAll();
};
