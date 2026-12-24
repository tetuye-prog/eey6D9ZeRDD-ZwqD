module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  const r = await page.evaluate(() => {
    const y = 2026, m = 11;
    const bad = { a: 'no', b: 'yes', c: 'no', d: 'no' }, good = { a: 'yes', b: 'no', c: 'yes', d: 'yes' };
    // 12/23: Exerciseだけ崩れ、12/24: Exercise 崩れ、12/25(今日): Exercise と Challenge が崩れ、他は良い
    const set = (d, c, v) => { getMonthData(c, y, m)[d] = { a: v, t: 1 }; };
    ['a','b','c','d'].forEach(c => { set(23, c, c === 'c' ? bad[c] : good[c]); set(24, c, c === 'c' ? bad[c] : good[c]); set(25, c, (c === 'c' || c === 'd') ? bad[c] : good[c]); });
    const h = buildSummaryNextStepHtml(y, m, 25);
    // 1日だけの崩れ
    set(24, 'c', good.c); const h2 = buildSummaryNextStepHtml(y, m, 25);
    // 良い日だけ
    ['a','b','c','d'].forEach(c => set(25, c, good[c])); const h3 = buildSummaryNextStepHtml(y, m, 25);
    // 見直し: 3日続き(a No=bad)
    return { run3: h.replace(/<[^>]+>/g, ' '), single: h2.replace(/<[^>]+>/g, ' '), allGood: h3.replace(/<[^>]+>/g, ' ') };
  });
  out.r = r;
  await page.evaluate(() => {
    const y = 2026, m = 11, bad = { c: 'no', d: 'no' };
    const set = (d, c, v) => { getMonthData(c, y, m)[d] = { a: v, t: 1 }; };
    set(24, 'c', 'no'); set(25, 'c', 'no'); set(25, 'd', 'no');
    const w = document.createElement('div'); w.className = 'daily-summary'; w.innerHTML = buildSummaryNextStepHtml(y, m, 25);
    modalQuestion.textContent = '🌱 今日のまとめ(確認用)'; modalBody.innerHTML = ''; modalBody.appendChild(w); modalOverlay.classList.add('active');
  });
  await page.waitForTimeout(300);
  await shot('nightly1225-7-miss-run', page);
  await closeAll();
};
