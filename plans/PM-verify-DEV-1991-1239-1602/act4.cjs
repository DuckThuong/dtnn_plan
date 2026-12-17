module.exports = async (page) => {
  const node = page.locator('.wf-tree-label-line').filter({ hasText: /Dự thảo/ }).first();
  await node.scrollIntoViewIfNeeded(); await node.click({ button: 'right' }); await page.waitForTimeout(1500);
  const m = await page.locator('.wf-tree-ctxmenu').allInnerTexts();
  console.log('CTXMENU', JSON.stringify(m));
  await page.screenshot({ path: 'anh/bosung/tbgh-cay-ctxmenu-nhanh-ket-thuc.png' });
  // thanh tiêu đề trang: các nút
  console.log('BTN', JSON.stringify((await page.locator('main button, .cmm-button button').allInnerTexts()).map(s=>s.trim()).filter(Boolean)));
};
