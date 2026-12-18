module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + process.env.URL); await page.waitForTimeout(7000);
  const info = await page.locator('.p-select').evaluateAll((a) => a.map((x) => { const r = x.getBoundingClientRect(); return JSON.stringify({ cls: x.className.slice(0, 80), vis: x.offsetParent !== null, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), parent: (x.parentElement.innerText || '').replace(/\s+/g, ' ').slice(0, 40) }); }));
  log(info.join('\n'));
  const p = page.locator('.p-select').nth(0);
  try { await p.click({ timeout: 8000 }); log('click ok'); } catch (e) { log('CLICK ERR', e.message.split('\n').slice(0, 8).join(' | ')); }
};
