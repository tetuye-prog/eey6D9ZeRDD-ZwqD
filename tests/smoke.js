// Playwright 回帰テスト: 日付固定クロックで起動し、基本動作と長期データでの速度を確認する
// 実行: node tests/smoke.js
const { chromium } = require('playwright');
const path = require('path');
const url = 'file://' + path.resolve(__dirname, '..', 'index.html');
const FIXED = new Date('2026-12-08T12:00:00+09:00');
let fails = 0;
const check = (name, ok, extra) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + extra : '')); if (!ok) fails++; };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ timezoneId: 'Asia/Tokyo', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.clock.install({ time: FIXED });
  await page.goto(url);
  await page.clock.runFor(1500);
  await page.waitForSelector('#daysGrid');

  check('t1 起動後 Loading が残らない', (await page.locator('#daysGrid .loading').count()) === 0);
  check('t2 起動エラー帯が出ない', (await page.locator('#startupErrorBanner').count()) === 0);
  const ver = await page.evaluate(() => typeof APP_VERSION !== 'undefined' ? APP_VERSION : null);
  check('t3 APP_VERSION が日付固定で始まる', /^\d{4}\.\d{2}\.\d{2}-\d+$/.test(ver || ''), ver);
  const lastErr = await page.evaluate(() => localStorage.getItem('yesno:last-error'));
  check('t4 yesno:last-error が記録されていない', !lastErr, lastErr || '');
  check('t5 pageerror なし', errors.length === 0, errors.join(' | '));

  // 再読み込み時の起動速度を確認
  const t0 = Date.now();
  await page.reload();
  await page.clock.runFor(1500);
  await page.waitForSelector('#daysGrid');
  check('t6 再読み込み後も Loading なし', (await page.locator('#daysGrid .loading').count()) === 0);
  check('t7 再読み込みが10秒以内(実時間)', Date.now() - t0 < 10000, (Date.now() - t0) + 'ms');

  await browser.close();
  console.log(fails ? `${fails} 件失敗` : '全て成功');
  process.exit(fails ? 1 : 0);
})();
