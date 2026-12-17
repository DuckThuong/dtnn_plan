const V = (page, t) => page.getByText(t, { exact: true }).locator('visible=true').last();
module.exports = async (page) => {
  await V(page,'Muối').click(); await page.waitForTimeout(2500);
  await V(page,'Điều chuyển nội bộ').click(); await page.waitForTimeout(3500);
  await V(page,'Quản lý nhập hàng').click(); await page.waitForTimeout(3500);
  await V(page,'Phiếu nhập kho').click(); await page.waitForTimeout(3500);
  console.log('BTN', JSON.stringify((await page.locator('button').allInnerTexts()).map(s=>s.trim()).filter(Boolean)));
  await page.screenshot({ path: 'anh/bosung/pnk-danh-sach.png' });
};
