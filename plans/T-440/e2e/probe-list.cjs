module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/29556?docCode=NHVK&mode=view&goods=VT&method=NHAP_DTHAU', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(15000);
  await page.screenshot({ path: __dirname + '/probe-list.png', fullPage: true });
  log('URL', page.url().replace(BASE, ''));
  log('BTN', JSON.stringify(await page.locator('button').allInnerTexts()));
  const row = page.locator('tr', { hasText: 'PNK/2153/2026/CC-HN' }).first();
  log('ROW', (await row.innerText().catch(()=> 'none')).replace(/\s+/g,' '));
  log('ROWBTN', JSON.stringify(await row.locator('button,a').allInnerTexts().catch(()=>[])));
};
