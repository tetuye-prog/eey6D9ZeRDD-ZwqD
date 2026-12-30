module.exports = async ({ page, out, shot, closeAll }) => {
  await closeAll();
  // 月の1日目に見立てて、バナーの生成だけ確認(時計は固定のため、Dateを差し替える)
  out.s6_html = await page.evaluate(() => {
    const R = Date; const fixed = new R(2026, 11, 1, 20, 0, 0);
    window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(fixed.getTime()); } static now() { return fixed.getTime(); } };
    const h = buildMonthStartBannerHtml(2026, 11, 1); const j = buildMonthStartBannerHtml(2026, 0, 1);
    window.Date = R; return [h.replace(/<[^>]+>/g, ' ').slice(0, 160), j];
  });
  await page.evaluate(() => { const t = new Date(); showDailySummaryPopup(t.getFullYear(), t.getMonth(), t.getDate()); });
  out.s6_noBannerToday = await page.evaluate(() => !(document.getElementById('modalBody').innerHTML.includes('🌸')));
  await closeAll();
  await page.evaluate(() => {
    const R = Date; const fixed = new R(2026, 11, 1, 20, 0, 0);
    window.__R = R; window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(fixed.getTime()); } static now() { return fixed.getTime(); } };
    showDailySummaryPopup(2026, 11, 1);
  });
  await page.waitForTimeout(900);
  out.s6_shown = await page.evaluate(() => !!document.querySelector('#modalBody .perfect-banner'));
  await shot('nightly1230-6-monthstart', page);
  await page.evaluate(() => { window.Date = window.__R; });
  await closeAll();
};
