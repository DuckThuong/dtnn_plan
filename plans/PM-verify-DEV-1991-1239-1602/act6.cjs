module.exports = async (page) => {
  const line = page.locator('.wf-tree-label-line').filter({ hasText: 'Phiếu nhập kho' }).first();
  await line.scrollIntoViewIfNeeded();
  console.log('btns in line', await line.locator('button').count());
  if (await line.locator('button').count()) await line.locator('button').first().click(); else { await line.click({button:'right'}); await page.waitForTimeout(800); const it = page.locator('.wf-tree-ctxitem').first(); console.log('ctx', await it.count()); if (await it.count()) await it.click(); }
  await page.waitForTimeout(8000);
  console.log('AFTER', page.url());
  const sel = await page.evaluate(() => [...document.querySelectorAll('p-select')].map((s) => (s.closest('.cmm-form-group')?.querySelector('label')?.innerText || '') + ':' + s.innerText.trim().slice(0, 40)));
  console.log('SEL', JSON.stringify(sel));
};
