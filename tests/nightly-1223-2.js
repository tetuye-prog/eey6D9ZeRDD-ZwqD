module.exports = async ({ page, out, shot }) => {
  const open = () => page.evaluate(() => document.getElementById('modalOverlay').classList.contains('active'));
  const len0 = await page.evaluate(() => history.length);
  await page.evaluate(() => showUnifiedStatsPopup());
  await page.waitForTimeout(300);
  out.opened = await open();
  out.lenAfterOpen = (await page.evaluate(() => history.length)) - len0;
  await page.goBack(); await page.waitForTimeout(300);
  out.closedByBack = !(await open());
  // 通常の閉じ方のあとに履歴が残らず、続けて開閉しても整合する
  await page.evaluate(() => showBadges()); await page.waitForTimeout(200);
  await page.evaluate(() => closeModal()); await page.waitForTimeout(400);
  out.closedNormal = !(await open());
  await page.evaluate(() => showBadges()); await page.waitForTimeout(300);
  await page.goBack(); await page.waitForTimeout(300);
  out.closedByBack2 = !(await open());
  // 確定メモが必須のとき: 今日のマスを開いて Yes/No を確定 → 戻るでは閉じず「未入力」
  await page.evaluate(() => { try { localStorage.setItem('yesno:opt-back-close', '0'); } catch (e) {} });
  await page.evaluate(() => showSettings()); await page.waitForTimeout(300);
  const l1 = await page.evaluate(() => history.length);
  await page.evaluate(() => closeModal()); await page.waitForTimeout(300);
  out.offNoPush = (await page.evaluate(() => history.length)) === l1;
  await page.evaluate(() => localStorage.removeItem('yesno:opt-back-close'));
  await shot('nightly1223-2-back', page);
};
module.exports = (function (prev) { return async (T) => {
  await prev(T);
  const { page, out } = T;
  await page.evaluate(() => { document.getElementById('modalOverlay').classList.remove('active'); });
  await page.waitForTimeout(400);
  await page.evaluate(() => switchToCalendar('a')); await page.waitForTimeout(400);
  await page.evaluate(() => openModal(5)); await page.waitForTimeout(400); // 過去日(確定済み)
  const pre = await page.evaluate(() => ({ memoInput: !!document.getElementById('memoTextInput'), btns: [...document.querySelectorAll('#modalBody button')].map(b => b.textContent.trim()).slice(0, 4) }));
  out.pastModal = pre;
}; })(module.exports);
module.exports = (function (prev) { return async (T) => {
  await prev(T);
  const { page, out } = T;
  await page.goBack(); await page.waitForTimeout(400);
  out.memoRequiredStaysOpen = await page.evaluate(() => document.getElementById('modalOverlay').classList.contains('active'));
  out.errText = await page.evaluate(() => (document.getElementById('memoRequiredError') || {}).textContent);
  await page.fill('#memoTextInput', 'テスト'); await page.waitForTimeout(100);
  await page.goBack(); await page.waitForTimeout(400);
  out.closesAfterMemo = !(await page.evaluate(() => document.getElementById('modalOverlay').classList.contains('active')));
}; })(module.exports);
