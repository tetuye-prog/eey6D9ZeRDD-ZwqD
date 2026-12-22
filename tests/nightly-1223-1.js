module.exports = async ({ page, out, shot }) => {
  const r = await page.locator('.backup-row button').evaluateAll(l => l.map(e => { const b = e.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height), Math.round(b.right)]; }));
  out.footer = r;
  out.noOverflow = r.every(x => x[2] <= 390);
  out.tapOk = r.every(x => x[1] >= 40);
  await shot('nightly1223-1-footer', page);
};
