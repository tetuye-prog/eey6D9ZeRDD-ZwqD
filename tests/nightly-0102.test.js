// 毎晩の改善の動作確認(1/2): node tests/nightly-0102.test.js  (HIDE_A=1 でMy Mindを非表示)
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
  const shot = (n) => page.screenshot({ path: `docs/auto-screenshots/nightly0102-${n}${sfx}-390.png` });
  const isOpen = () => page.evaluate(() => document.getElementById('modalOverlay').classList.contains('active'));
  // ① 数字の桁そろえ
  await page.evaluate(() => showDailySummaryPopup(2027, 0, 14)); await page.waitForTimeout(900);
  out.now = await page.evaluate(() => new Date().toString()); out.s1 = await page.evaluate(() => getComputedStyle(document.querySelector('.next-step-box')).fontVariantNumeric);
  await shot('1-summary');
  // ④⑥⑦ まとめ
  out.s4_anniv = await page.evaluate(() => [...document.querySelectorAll('.perfect-banner')].map(e => e.textContent).join(' | '));
  out.s7_drink = await page.evaluate(() => /昨日より2杯少なく/.test([...document.querySelectorAll('.next-step-box')].pop().textContent));
  out.s3_redoOn = await page.evaluate(() => /Clear answer/.test([...document.querySelectorAll('.next-step-box')].pop().textContent));
  await page.evaluate(() => { const e = [...document.querySelectorAll('.next-step-box')].pop(); e && e.scrollIntoView({ block: 'center' }); });
  await shot('7-nextstep');
  // ② Esc
  out.cel = await page.evaluate(() => document.getElementById('modalClose') && getComputedStyle(document.getElementById('modalClose')).pointerEvents);
  await page.clock.runFor(6000); await page.waitForTimeout(300);
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  out.s2_closed = !(await isOpen());
  // ③ 設定オフ→案内が消える
  await page.evaluate(() => localStorage.setItem('yesno:opt-redo-hint', '0'));
  await page.evaluate(() => showDailySummaryPopup(2027, 0, 14)); await page.waitForTimeout(600);
  out.s3_redoOff = await page.evaluate(() => !/Clear answer/.test([...document.querySelectorAll('.next-step-box')].pop().textContent));
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  await page.evaluate(() => showSettings()); await page.waitForTimeout(600);
  out.s3_toggle = await page.evaluate(() => { const t = document.getElementById('optRedoHintToggle'); if (t) t.scrollIntoView({ block: 'center' }); return !!t && t.checked === false; });
  await page.waitForTimeout(300); await shot('3-settings');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  // ⑤ 分布
  await page.evaluate(() => showUnifiedStatsPopup()); await page.waitForTimeout(900);
  out.s5 = await page.evaluate(() => { const s = document.getElementById('dayCountSection'); if (s) s.scrollIntoView({ block: 'start' }); return s ? s.textContent.replace(/\s+/g, ' ').slice(0, 260) : null; });
  await page.waitForTimeout(500); await shot('5-stats');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  // ⑥ 記念日バナー(まとめの先頭付近)
  await page.evaluate(() => showDailySummaryPopup(2027, 0, 14)); await page.waitForTimeout(900);
  await page.evaluate(() => { const e = document.querySelector('.daily-summary-top'); e && e.scrollIntoView(); });
  await shot('6-anniversary');
  console.log(JSON.stringify(out, null, 1), errs);
  await b.close();
})();
