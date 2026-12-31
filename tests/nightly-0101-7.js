// sw.js の buildNudge を取り出して、固定日付で通知文を確認する
module.exports = async ({ page, out }) => {
  const fs = require('fs'), vm = require('vm');
  const src = fs.readFileSync('sw.js', 'utf8');
  const fn = src.slice(src.indexOf('function buildNudge'), src.indexOf("self.addEventListener('push'"));
  const mirror = await page.evaluate(() => { const data = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^yesno:([a-d]:)?\d{4}-\d{2}$/.test(k) || k === 'yesno:calendar-enabled') data[k] = localStorage.getItem(k); } return { data }; });
  const run = (hideA, off, today) => {
    const m = JSON.parse(JSON.stringify(mirror));
    if (off) m.data['yesno:opt-nudge-weekday'] = '0';
    if (hideA) m.data['yesno:calendar-enabled'] = 'false';
    // 今日(水曜)の確定を消す=未確定にして朝の通知を作る
    const RealDate = Date; const fixed = new RealDate(today);
    class FD extends RealDate { constructor(...a) { if (a.length) super(...a); else super(fixed.getTime()); } static now() { return fixed.getTime(); } }
    const ctx = { Date: FD, JSON, Math, String, Set, Object, Array, Number, console };
    vm.createContext(ctx); vm.runInContext(fn + '\nthis.f = buildNudge;', ctx);
    ['a', 'b', 'c', 'd'].forEach(c => { const k = c === 'a' ? 'yesno:2027-01' : `yesno:${c}:2027-01`; const o = JSON.parse(m.data[k] || '{}'); delete o[String(fixed.getDate())]; m.data[k] = JSON.stringify(o); });
    return ctx.f('morning', m);
  };
  const wed = '2027-01-13T07:30:00+09:00'; // 水曜: Exercise/Alcohol が崩れやすい種データ
  out.s7on = run(false, false, wed).body;
  out.s7off = run(false, true, wed).body;
  out.s7hideA = run(true, false, wed).body;
  { const pg = await page.context().newPage(); await pg.setViewportSize({ width: 390, height: 360 }); await pg.setContent(`<body style="font-family:sans-serif;background:#eee;padding:16px"><div style="background:#fff;border-radius:16px;padding:14px;box-shadow:0 2px 8px #0003"><b>🌅 今日の予想</b><div style="white-space:pre-wrap;font-size:14px;margin-top:6px">${out.s7on.replace(/</g,'&lt;')}</div></div><p style="color:#666;font-size:12px">朝の通知の文面(確認用・曜日の先読みはAlcohol)</p>`); await pg.screenshot({ path: 'docs/auto-screenshots/nightly0101-7-notification' + (process.env.HIDE_A ? '-hideA' : '') + '-390.png' }); await pg.close(); }
  out.s7thu = run(false, false, '2027-01-14T07:30:00+09:00').body;
};
// 通知の文面を見やすく画像にする(実際の通知の見た目ではなく、文面の確認用)
module.exports.after = null;
