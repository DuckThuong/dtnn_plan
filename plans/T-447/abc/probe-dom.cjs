module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=QDNH&goods=MUOI&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
  await page.getByText('Cấp đơn vị ban hành').first().waitFor({ timeout: 120000 }); await page.waitForTimeout(20000);
  log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('div.cmm-form-group')].map(g => [(g.querySelector('label')||{}).innerText, !!g.querySelector('.p-disabled'), ((g.querySelector('.p-select-label')||{}).innerText||'').trim()]))));
  log('USER', (await page.locator('.cmm-user-name, [class*=user]').first().innerText().catch(()=>'')).replace(/\n/g,' '));
};
