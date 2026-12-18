const OUT = __dirname + '/out';
module.exports = async ({ page, log, BASE }) => {
  page.on('response', async (r) => { if (/grid-rows$/.test(r.url().split('?')[0]) && r.request().method() === 'POST') { let b = ''; try { b = await r.text(); } catch {} log('GRID-ROWS', (r.request().postData() || '').slice(0, 300), '=>', b.slice(0, 500)); } });
  await page.goto(BASE + process.env.URL); await page.waitForTimeout(8000);
  const plus = page.locator('text=Biên bản kiểm kê').first().locator('xpath=..').locator('[class*=plus],svg,button,i').last();
  log('PLUS count', await page.locator('[class*=add],[class*=plus]').count());
  await page.getByText('Biên bản kiểm kê', { exact: true }).first().locator('xpath=following-sibling::*[1]').click({ timeout: 8000 }).catch((e) => log('PLUS ERR', e.message.split('\n')[0]));
  await page.waitForTimeout(8000); log('URL', page.url());
  log('CLS', JSON.stringify(await page.locator('.p-select').evaluateAll((a) => a.map((x) => x.classList.contains('p-disabled') + ':' + (x.innerText || '').replace(/\s+/g, ' ').slice(0, 40)))));
  await page.screenshot({ path: `${OUT}/d21-after-plus.png`, fullPage: true });
};
