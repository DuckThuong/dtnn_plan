module.exports = async (page) => {
  const n = page.getByText('Thông báo giao hàng', { exact: true });
  console.log('count', await n.count());
  await n.first().click(); await page.waitForTimeout(6000);
  console.log('URL2', page.url());
  console.log('BTN', JSON.stringify((await page.locator('button').allInnerTexts()).map(s=>s.trim()).filter(Boolean)));
};
