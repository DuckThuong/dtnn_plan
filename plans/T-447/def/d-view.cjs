module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/document-management/38294/view', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(15000);
  log('BUTTONS', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].map(b => b.innerText.trim()).filter(Boolean))));
  log('ABSTRACT', await page.locator('textarea').first().inputValue().catch(()=>'?'));
  await page.screenshot({ path: __dirname + '/d-view.png' });
};
