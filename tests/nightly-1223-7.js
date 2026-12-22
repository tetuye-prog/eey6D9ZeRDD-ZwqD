module.exports = async ({ page, out, shot, closeAll }) => {
  // 火曜(今日=12/22)では従来の一歩のまま
  out.tue = await page.evaluate(() => (buildMorningNudgeHtml().match(/next-step-body">([^<]*)/) || [])[1]);
  // 月曜に日付を差し替えて確認(12/21を月曜扱いにするため、Dateだけ一時的に差し替え)
  out.mon = await page.evaluate(() => {
    const RealDate = Date; const fake = new RealDate('2026-12-21T08:30:00+09:00').getTime();
    class D extends RealDate { constructor(...a) { if (a.length === 0) super(fake); else super(...a); } static now() { return fake; } }
    window.Date = D;
    try { const h = buildMorningNudgeHtml(); return { body: (h.match(/next-step-body">([^<]*)/) || [])[1], title: (h.match(/next-step-title">([^<]*)/) || [])[1], tappable: /data-nudge-cal/.test(h) }; } finally { window.Date = RealDate; }
  });
  out.mon1214 = await page.evaluate(() => {
    const RealDate = Date; const fake = new RealDate('2026-12-14T08:30:00+09:00').getTime();
    class D extends RealDate { constructor(...a) { if (a.length === 0) super(fake); else super(...a); } static now() { return fake; } }
    window.Date = D;
    try { const h = buildMorningNudgeHtml(); return { body: (h.match(/next-step-body">([^<]*)/) || [])[1], tappable: /data-nudge-cal/.test(h) }; } finally { window.Date = RealDate; }
  });
  // 見た目: 朝の画面を月曜として表示
  await page.evaluate(() => {
    const RealDate = Date; const fake = new RealDate('2026-12-14T08:30:00+09:00').getTime();
    class D extends RealDate { constructor(...a) { if (a.length === 0) super(fake); else super(...a); } static now() { return fake; } }
    window.__RD = RealDate; window.Date = D; showMoodSplash(() => {});
  });
  await page.waitForTimeout(400);
  await shot('nightly1223-7-monday-fresh', page);
  await page.evaluate(() => { window.Date = window.__RD; });
  await closeAll();
};
