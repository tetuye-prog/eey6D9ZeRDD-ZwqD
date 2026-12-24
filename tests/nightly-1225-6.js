module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  // 今日(12/25)を全部「できた」にして、通算パーフェクト数を節目ちょうどにそろえる
  const info = await page.evaluate(() => {
    const y = 2026, m = 11, d = new Date().getDate();
    const good = { a: 'yes', b: 'no', c: 'yes', d: 'yes' };
    ALL_CALS.forEach(c => { const data = getMonthData(c, y, m); data[d] = { a: good[c], t: 1 }; });
    // 通算を調整: 今日を含めて10回にするため、他の日のパーフェクトを数えて余りを崩す
    let n = countPerfectDays();
    return { n, d };
  });
  out.before = info.n;
  // 節目に合わせるのは難しいので、PERFECT_TOTAL_MILESTONES を一時的に現在の通算に合わせて検証
  const r = await page.evaluate((d) => {
    const t = countPerfectDays(); PERFECT_TOTAL_MILESTONES.push(t);
    return { t, html: buildPerfectTotalMilestoneHtml(2026, 11, d).replace(/<[^>]+>/g, ' ') };
  }, info.d);
  out.hit = r;
  out.notToday = await page.evaluate(() => buildPerfectTotalMilestoneHtml(2026, 11, 3));
  await page.evaluate((d) => { const w = document.createElement('div'); w.className = 'daily-summary'; w.innerHTML = buildPerfectTotalMilestoneHtml(2026, 11, d); modalQuestion.textContent = '🎉 今日のまとめ(確認用)'; modalBody.innerHTML = ''; modalBody.appendChild(w); modalOverlay.classList.add('active'); }, info.d);
  await page.waitForTimeout(300);
  await shot('nightly1225-6-perfect-total', page);
  await closeAll();
};
