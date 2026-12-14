module.exports = async ({ page, out, shot }) => {
  out.tpNear = await page.locator('.today-progress.tp-near, .today-progress.tp-mid, .today-progress.tp-zero').evaluateAll(l => l.map(e => e.className + ':' + e.textContent));
  await shot('nightly1215-1-progress-badge', page.locator('#calendarGrid, .calendar-grid, body').first());
};
