const OUT = __dirname + '/out';
module.exports = async ({ page, log, BASE }) => {
  page.on('response', async (r) => { if (/grid-rows$/.test(r.url().split('?')[0]) && r.request().method() === 'POST') { let b = ''; try { b = await r.text(); } catch {} log('GRID-ROWS', (r.request().postData() || '').slice(0, 300), '=>', b.slice(0, 400)); } });
  await page.goto(BASE + process.env.URL); await page.waitForTimeout(9000);
  log('CLS', JSON.stringify(await page.locator('.p-select').evaluateAll((a) => a.map((x) => x.classList.contains('p-disabled'))))); await page.screenshot({ path: OUT + '/d21-pre.png', fullPage: true }); const s = page.locator('.p-select').nth(2); await s.click({ timeout: 10000 }); await page.waitForTimeout(1500);
  const o = (await page.locator('[role=option]').allTextContents()).map((x) => x.trim()); log('OPTIONS vi tri luu kho', JSON.stringify(o));
  if (o.length) { await page.locator('[role=option]').nth(+(process.env.IDX || 0)).click(); await page.waitForTimeout(4000); }
  await page.screenshot({ path: `${OUT}/d21-explore2.png`, fullPage: true });
  log('SELECTS', JSON.stringify(await page.locator('.p-select').evaluateAll((a) => a.map((x) => (x.innerText || '').replace(/\s+/g, ' ').slice(0, 60)))));
  log('NUT', JSON.stringify(await page.locator('button').evaluateAll((a) => a.map((x) => (x.innerText || x.title || '').trim()).filter(Boolean))));
};

