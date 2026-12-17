const V = (page, t) => page.getByText(t, { exact: true }).locator('visible=true').last();
module.exports = async (page) => {
  await V(page,'Muối').click(); await page.waitForTimeout(2500); console.log('muoi');
  await V(page,'Điều chuyển nội bộ').click(); await page.waitForTimeout(3500); console.log('dcnb');
  for (const t of ['Lệnh nhập kho','Quản lý nhập hàng']) { await V(page,t).click(); await page.waitForTimeout(3500);
    console.log(t, page.url());
    await page.screenshot({ path: 'anh/bosung/tab-'+t.replace(/ /g,'_')+'.png' }); }
};
