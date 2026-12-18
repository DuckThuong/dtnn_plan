const OUT = __dirname + '/out';
module.exports = async ({ page, log, BASE }) => {
  page.on('response', async (r) => { if (/grid-rows$/.test(r.url().split('?')[0]) && r.request().method() === 'POST') { let b = ''; try { b = await r.text(); } catch {} log('GRID-ROWS', (r.request().postData() || '').slice(0, 260), '=>', b.slice(0, 260)); } });
  await page.goto(BASE + process.env.URL); await page.waitForTimeout(8000);
  const info = await page.locator('.p-select').evaluateAll((a) => a.map((x, i) => i + ':' + (x.classList.contains('p-disabled') ? 'DISABLED' : 'on') + ':' + (x.innerText || '').replace(/\s+/g, ' ').slice(0, 60)));
  log(info.join(' | '));
  await page.screenshot({ path: `${OUT}/d21-explore.png`, fullPage: true });
  const n = await page.locator('.p-select').count();
  for (let i = 0; i < n; i++) { const s = page.locator('.p-select').nth(i); if ((await s.getAttribute('class')).includes('p-disabled')) continue; await s.click(); await page.waitForTimeout(1500); log('OPTIONS', i, JSON.stringify((await page.locator('[role=option]').allTextContents()).map((x) => x.trim()).slice(0, 30))); await page.keyboard.press('Escape'); }
};
