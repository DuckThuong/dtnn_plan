module.exports = async (page) => {
  const line = page.locator('.wf-tree-label-line').filter({ hasText: 'Phiếu nhập kho' }).locator('visible=true').first();
  console.log('n', await line.count());
  await line.scrollIntoViewIfNeeded(); await line.click({ button: 'right' }); await page.waitForTimeout(1200);
  console.log('CTX', JSON.stringify(await page.locator('.wf-tree-ctxmenu').allInnerTexts()));
  await page.locator('.wf-tree-ctxitem').first().click().catch(e=>console.log('noctx'));
  await page.waitForTimeout(9000); console.log('AFTER', page.url());
};
