module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/document-management', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Thêm mới/ }).first().waitFor({ timeout: 180000 }); await page.waitForTimeout(3000);
  await page.getByRole('button', { name: /Thêm mới/ }).first().click(); await page.waitForTimeout(6000);
  log('URL', page.url().replace(BASE,''));
  log('LABELS', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('label')].map(l => l.innerText.trim()).filter(Boolean))));
  log('BUTTONS', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].map(b => b.innerText.trim()).filter(Boolean))));
  await page.screenshot({ path: __dirname + '/probe-them.png' });
};
