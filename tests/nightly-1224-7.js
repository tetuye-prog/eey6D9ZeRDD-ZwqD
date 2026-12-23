module.exports = async ({ page, out, shot, closeAll }) => {
  // 12/24 はデータあり(21日まで確定+昨日以前の3日以内に記録) → 3日空いていないので出ない
  out.html24 = await page.evaluate(() => buildMorningWelcomeBackHtml().length);
  // 時計を進めずに、22〜23日のデータ有無を操作: 21日以前だけを残し、今日を12/28相当にするため関数を直接検証
  out.simulated = await page.evaluate(() => {
    const RealDate = Date; const fixed = new RealDate(2026, 11, 28, 8, 30);
    class FD extends RealDate { constructor(...a) { if (a.length) super(...a); else super(fixed.getTime()); } static now() { return fixed.getTime(); } }
    window.Date = FD; const h = buildMorningWelcomeBackHtml(); window.Date = RealDate; return h.length;
  });
  await page.evaluate(() => {
    const RealDate = Date; const fixed = new RealDate(2026, 11, 28, 8, 30);
    class FD extends RealDate { constructor(...a) { if (a.length) super(...a); else super(fixed.getTime()); } static now() { return fixed.getTime(); } }
    window.Date = FD; const wrap = document.createElement('div'); wrap.id = 'wbTest'; wrap.className = 'daily-summary'; wrap.innerHTML = buildMorningWelcomeBackHtml(); window.Date = RealDate;
    modalQuestion.textContent = '☀️ 朝の画面(確認用)'; modalBody.innerHTML = ''; modalBody.appendChild(wrap); modalOverlay.classList.add('active');
  });
  await page.waitForTimeout(300);
  out.text = await page.locator('.welcome-back-box').innerText();
  await shot('nightly1224-7-welcomeback', page);
  // 設定オフ(ひとこと通知OFF)なら出ない
  out.offNoShow = await page.evaluate(() => { localStorage.setItem('yesno:opt-nudge', '0'); const h = buildMorningWelcomeBackHtml(); localStorage.removeItem('yesno:opt-nudge'); return h.length; });
  await closeAll();
};
