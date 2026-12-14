module.exports = async ({ page, out, closeAll, shot }) => {
  // 12/14のbを崩し、12/15のbを良い答えにして立て直し状況を作る(保存済みデータの書き換えは画面内のみ・直後に戻す)
  const r = await page.evaluate(() => {
    const n = new Date(); const y = n.getFullYear(), m = n.getMonth(), d = n.getDate();
    const keep = JSON.stringify(getMonthData('b', y, m));
    const base = {}; for (let i = 1; i < 14; i++) base[i] = { a: goodAnswerFor('b'), t: 1 };
    ['10','11'].forEach(mm => ['yesno:2026-'+mm,'yesno:b:2026-'+mm,'yesno:c:2026-'+mm,'yesno:d:2026-'+mm].forEach(k => localStorage.removeItem(k)));
    ['a','c','d'].forEach(c => { const o = getMonthData(c, y, m); Object.keys(o).forEach(k => delete o[k]); });
    const md = getMonthData('b', y, m);
    Object.keys(md).forEach(k => delete md[k]);
    Object.assign(md, base);
    md[d - 1] = { a: goodAnswerFor('b') === 'no' ? 'yes' : 'no', t: 1 };
    md[d] = { a: goodAnswerFor('b'), t: 1 };
    const st = computeRecoveryStats();
    showDailySummaryPopup(y, m, d);
    return { total: ALL_CALS.reduce((x, c) => x + st[c].ok, 0) };
  });
  await page.waitForTimeout(500);
  out.total = r.total;
  out.banner = await page.locator('.recovery-banner').innerText().catch(() => 'none');
  out.milestoneCls = await page.locator('.recovery-milestone').count();
  await shot('nightly1215-6-recovery-milestone', page.locator('#modalBody'));
  await closeAll();
};
