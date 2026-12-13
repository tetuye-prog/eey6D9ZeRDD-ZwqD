module.exports = async ({ page, out, closeAll, shot }) => {
  await closeAll();
  out.badge0 = await page.locator('.day-cell.today .today-progress').innerText().catch(() => 'NONE');
  // 今日(13日)にAlcoholだけ確定させる(画面上の状態として)
  await page.evaluate(() => { monthData[13] = { a: 'no', t: 1 }; return render(); });
  out.badge1 = await page.locator('.day-cell.today .today-progress').innerText().catch(() => 'NONE');
  const cell = page.locator('.day-cell.today');
  await cell.scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/auto-screenshots/nightly1213-1-today-badge-390.png' });
  await page.evaluate(() => { delete monthData[13]; return render(); });
};
