// 毎晩の改善の動作確認(1/3): node tests/nightly-0102.test.js  (HIDE_A=1 でMy Mindを非表示)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Asia/Tokyo' });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  const NOW = '2027-01-14T20:30:00+09:00';
  await page.clock.install({ time: new Date(NOW) });
  await page.addInitScript(({ hideA, now }) => {
    if (localStorage.getItem('seeded')) return;
    localStorage.setItem('seeded', '1'); localStorage.setItem('yesno:mig-mymind-yesgood', '1');
    const good = { a: 'yes', b: 'no', c: 'yes', d: 'yes' }, bad = { a: 'no', b: 'yes', c: 'no', d: 'no' };
    const key = (c, m) => c === 'a' ? `yesno:${m}` : `yesno:${c}:${m}`;
    const base = new Date(now); const store = {};
    for (let k = 1; k <= 92; k++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - k);
      const ym = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      ['a', 'b', 'c', 'd'].forEach(c => {
        const isBad = (c === 'c' && d.getDay() === 3) || (c === 'b' && (d.getDay() === 3 || d.getDate() % 9 === 0)) || (c === 'a' && d.getDate() % 7 === 0);
        (store[key(c, ym)] = store[key(c, ym)] || {})[d.getDate()] = { a: isBad ? bad[c] : good[c], t: 1 };
      });
    }
    { const t = new Date(now); const ym = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0'); const td = { a: 'yes', b: 'yes', c: 'no', d: 'yes' }; ['a','b','c','d'].forEach(c => { (store[key(c, ym)] = store[key(c, ym)] || {})[t.getDate()] = { a: td[c], t: 1 }; });
      store[key('b', ym)][t.getDate() - 1] = { a: 'yes', t: 1 }; }
    Object.keys(store).forEach(k => localStorage.setItem(k, JSON.stringify(store[k])));
    localStorage.setItem('yesno:drink-count:2027-0', JSON.stringify({ 13: 3, 14: 1 }));
    if (hideA) localStorage.setItem('yesno:calendar-enabled', 'false');
  }, { hideA: !!process.env.HIDE_A, now: NOW });
  await page.goto('file://' + process.cwd() + '/index.html');
  await page.waitForTimeout(1500);
  const out = { banner: await page.locator('#startupErrorBanner').count() };
  const sfx = process.env.HIDE_A ? '-hideA' : '';
  const shot = (n) => page.screenshot({ path: `docs/auto-screenshots/nightly0103-${n}${sfx}-390.png` });
  const qtext = () => page.evaluate(() => document.getElementById('modalQuestion').textContent);
  // ① 明日の予想チップ
  await page.evaluate(() => { const t = new Date(); t.setDate(t.getDate() + 1); const cals = ALL_CALS.slice(); saveTomorrowPrediction(cals[0], t, goodAnswerFor(cals[0])); saveTomorrowPrediction(cals[1], t, goodAnswerFor(cals[1]) === 'yes' ? 'no' : 'yes'); });
  await page.evaluate(() => showTomorrowAskPopup()); await page.waitForTimeout(500);
  out.s1_chips = await page.evaluate(() => [...document.querySelectorAll('.tm-chip')].map(e => e.className + ':' + e.textContent));
  await shot('1-chips');
  await page.evaluate(() => closeModal()); await page.waitForTimeout(300);
  // ② Enterでまとめを閉じて次へ
  await page.evaluate(() => showDailySummaryPopup(2027, 0, 14)); await page.waitForTimeout(800);
  await page.clock.runFor(6000);
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await page.keyboard.press('Enter'); await page.waitForTimeout(400);
  out.s2_after = await qtext();
  await page.evaluate(() => closeModal()); await page.waitForTimeout(300);
  // ③ 設定
  await page.evaluate(() => showSettings()); await page.waitForTimeout(600);
  out.s3_toggle = await page.evaluate(() => { const t = document.getElementById('optBestWeekToggle'); if (t) t.scrollIntoView({ block: 'center' }); return !!t && t.checked; });
  await page.waitForTimeout(300); await shot('3-settings');
  await page.evaluate(() => closeModal()); await page.waitForTimeout(300);
  out.s3_on = await page.evaluate(() => buildBestWeekHtml().length > 0);
  await page.evaluate(() => localStorage.setItem('yesno:opt-best-week', '0'));
  out.s3_off = await page.evaluate(() => buildBestWeekHtml() === '');
  await page.evaluate(() => localStorage.removeItem('yesno:opt-best-week'));
  // ④ 予想のまとめ
  await page.evaluate(() => { const t = new Date(); t.setDate(t.getDate() + 1); ALL_CALS.forEach((c, i) => saveTomorrowPrediction(c, t, i === 1 ? (goodAnswerFor(c) === 'yes' ? 'no' : 'yes') : goodAnswerFor(c))); });
  await page.evaluate(() => showTomorrowPredictionScreen()); await page.waitForTimeout(600);
  out.s4 = await page.evaluate(() => { const b = document.querySelector('#modalBody .next-step-box'); return b ? b.textContent.replace(/\s+/g, ' ') : document.getElementById('modalBody').textContent.slice(0, 120); });
  await shot('4-recap');
  await page.evaluate(() => closeModal()); await page.waitForTimeout(300);
  // ⑤ 伸びたカレンダー
  await page.evaluate(() => showUnifiedStatsPopup()); await page.waitForTimeout(900);
  out.s5 = await page.evaluate(() => { const s = document.getElementById('growthCalBox'); if (s) s.scrollIntoView({ block: 'center' }); return s ? s.textContent : null; });
  await page.waitForTimeout(400); await shot('5-stats');
  await page.evaluate(() => closeModal()); await page.waitForTimeout(300);
  // ⑥ 今月の回数の節目(回数をさし替えて確認)
  out.s6 = await page.evaluate(() => { const o = window.monthRateRange; window.monthRateRange = (y, m, d) => d === 13 ? { g: 49, n: 60 } : { g: 50, n: 62 }; const h = buildMonthCountBannerHtml(2027, 0, 14); window.monthRateRange = (y, m, d) => ({ g: 50, n: 60 }); const h2 = buildMonthCountBannerHtml(2027, 0, 14); window.monthRateRange = o; return { hit: h.replace(/<[^>]+>/g, ''), none: h2 }; });
  await page.evaluate(() => { const o = window.monthRateRange; window.monthRateRange = (y, m, d) => d === 13 ? { g: 49, n: 60 } : { g: 50, n: 62 }; showDailySummaryPopup(2027, 0, 14); window.monthRateRange = o; }); await page.waitForTimeout(900);
  await page.evaluate(() => { const e = document.querySelector('.daily-summary-top'); e && e.scrollIntoView(); }); await shot('6-monthcount');
  await page.evaluate(() => closeModal()); await page.waitForTimeout(300);
  // ⑦ 朝の今週の良い日
  out.s7 = await page.evaluate(() => buildMorningWeekGoalHtml().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  await page.evaluate(() => { const d = document.createElement('div'); d.innerHTML = buildMorningWeekGoalHtml(); d.style.cssText = 'position:fixed;top:120px;left:12px;right:12px;z-index:99999;background:#fff'; document.body.appendChild(d); });
  await shot('7-morning');
  console.log(JSON.stringify(out, null, 1), errs);
  await b.close();
})();
