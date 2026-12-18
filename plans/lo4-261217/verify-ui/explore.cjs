// Khảo sát form: node run.cjs <PREFIX> explore.cjs ; URL=đường dẫn sau BASE
module.exports = async ({ page, log, BASE }) => {
  const url = process.env.URL; await page.goto(BASE + url); await page.waitForTimeout(6000);
  log('URL', page.url());
  const items = await page.evaluate(() => [...document.querySelectorAll('input,textarea,select,button,mat-select,[role=combobox]')].filter(e => e.offsetParent).map(e => (e.tagName + '|' + (e.getAttribute('formcontrolname')||e.id||e.name||'') + '|' + (e.getAttribute('placeholder')||'') + '|' + (e.innerText||e.value||'').trim().slice(0,40))));
  log(items.join('\n'));
  await page.screenshot({ path: __dirname + '/out/explore.png', fullPage: true });
};
