const OUT = __dirname + '/out';
module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + process.env.URL); await page.waitForTimeout(9000);
  log('LABELS', JSON.stringify(await page.locator('label').evaluateAll((a) => a.filter((x) => x.offsetParent).map((x) => (x.innerText || '').replace(/\s+/g, ' ').trim()))));
  log('SELECTS', JSON.stringify(await page.locator('.p-select,p-treeselect').evaluateAll((a) => a.map((x) => x.tagName + ':' + (x.classList.contains('p-disabled') ? 'DIS' : 'on') + ':' + (x.innerText || '').replace(/\s+/g, ' ').slice(0, 45)))));
  await page.mouse.move(1100, 600);
  for (let i = 0; i <= 4; i++) { await page.screenshot({ path: `${OUT}/pnk-scroll${i}.png` }); await page.mouse.wheel(0, 600); await page.waitForTimeout(700); }
};
