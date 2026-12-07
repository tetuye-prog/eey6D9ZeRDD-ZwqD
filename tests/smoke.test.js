// Playwright 回帰テスト（日付固定クロック）。実行: node tests/smoke.test.js
// 前提: require('playwright') が使えること。アプリ本体・保存データは変更しない。
const { chromium } = require('playwright');
const path = require('path');
const FIXED = new Date('2026-12-08T09:00:00+09:00');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');

let failed = 0;
const check = (name, ok, info = '') => {
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  ' + info));
  if (!ok) failed++;
};

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ timezoneId: 'Asia/Tokyo', locale: 'ja-JP', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  await page.clock.install({ time: FIXED });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(URL);
  await page.clock.runFor(10000); // 起動時の8秒タイムアウト等を進める
  await page.waitForSelector('#daysGrid', { timeout: 10000 });

  check('t1 カレンダーが描画され Loading… が残らない',
    await page.locator('#daysGrid .loading').count() === 0);
  check('t2 日付セルが28個以上ある',
    (await page.locator('#daysGrid > *').count()) >= 28);
  check('t3 起動エラーバナーが出ていない',
    await page.locator('#startupErrorBanner').count() === 0);
  check('t4 未捕捉のJSエラーがない', errors.length === 0, errors.join(' | '));
  const lastErr = await page.evaluate(() => localStorage.getItem('yesno:last-error'));
  check('t5 yesno:last-error が記録されていない', lastErr === null, String(lastErr));
  const clockNow = await page.evaluate(() => new Date().getFullYear() + '-' + (new Date().getMonth() + 1));
  check('t6 固定クロックが効いている(2026-12)', clockNow === '2026-12', clockNow);

  // 再読み込みしても同様に起動できる
  await page.reload();
  await page.clock.runFor(10000);
  await page.waitForSelector('#daysGrid', { timeout: 10000 });
  check('t7 再読み込み後も Loading… が残らない',
    await page.locator('#daysGrid .loading').count() === 0);

  await browser.close();
  console.log(failed ? `\n${failed} 件失敗` : '\n全テスト合格');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
