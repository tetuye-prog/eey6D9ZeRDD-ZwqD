module.exports = async ({ page, out, closeAll }) => {
  await closeAll();
  await page.evaluate(() => { window.__v = []; navigator.vibrate = (p) => { window.__v.push(p); return true; }; });
  const before = await page.evaluate(() => activeCal);
  await page.evaluate(() => { switchToCalendar(activeCal); });
  out.s2_same = await page.evaluate(() => window.__v.length);
  await page.evaluate(() => { switchToCalendar(activeCal === 'b' ? 'c' : 'b'); });
  out.s2_switch = await page.evaluate(() => [window.__v.slice(), activeCal]);
  await page.evaluate(() => { localStorage.setItem('yesno:opt-haptics', '0'); window.__v.length = 0; switchToCalendar(activeCal === 'b' ? 'c' : 'b'); });
  out.s2_hapticsOff = await page.evaluate(() => window.__v.length);
  await page.evaluate((b) => { localStorage.removeItem('yesno:opt-haptics'); switchToCalendar(b); }, before);
};
