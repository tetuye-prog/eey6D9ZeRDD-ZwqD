module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  // 今日を含めて通算ちょうど100日になるよう、古い記録を端末内(テスト用の状態)から外して確認する
  out.s6 = await page.evaluate(() => {
    const n = new Date(); const y = n.getFullYear(), m = n.getMonth(), d = n.getDate();
    const cutoff = new Date(y, m, d - 100).getTime();
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i); const mm = /^yesno:(?:([a-d]):)?(\d{4})-(\d{2})$/.exec(k || ''); if (!mm) continue;
      const o = JSON.parse(localStorage.getItem(k)); let ch = false;
      Object.keys(o).forEach(dk => { if (new Date(+mm[2], +mm[3] - 1, +dk).getTime() <= cutoff) { delete o[dk]; ch = true; } });
      if (ch) localStorage.setItem(k, JSON.stringify(o));
    }
    // 今日の4つを確定にする
    const key = 'yesno:' + y + '-' + String(m + 1).padStart(2, '0');
    const t = { a: 'yes', b: 'no', c: 'yes', d: 'yes' };
    ['a', 'b', 'c', 'd'].forEach(c => { const kk = c === 'a' ? key : 'yesno:' + c + ':' + y + '-' + String(m + 1).padStart(2, '0'); const o = JSON.parse(localStorage.getItem(kk) || '{}'); o[d] = { a: t[c], t: 1 }; localStorage.setItem(kk, JSON.stringify(o)); });
    let cnt=new Set(); for(let i=0;i<localStorage.length;i++){const mm=/^yesno:(?:[a-d]:)?(\d{4})-(\d{2})$/.exec(localStorage.key(i)||''); if(mm){const o=JSON.parse(localStorage.getItem(localStorage.key(i))); Object.keys(o).forEach(dk=>cnt.add(mm[1]+mm[2]+dk));}} return { days: cnt.size };
  });
  await page.reload(); await page.waitForTimeout(1500);
  await page.evaluate(() => { const n = new Date(); showDailySummaryPopup(n.getFullYear(), n.getMonth(), n.getDate()); }); await page.waitForTimeout(600);
  out.s6text = await page.locator('.perfect-banner').allInnerTexts();
  await shot('nightly1226-6-recorddays', page);
  await closeAll();
};
