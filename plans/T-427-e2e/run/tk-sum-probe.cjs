// Thẻ kho: mở qua menu, bấm Tổng hợp thẻ, chụp hộp thoại (KHÔNG xác nhận). Chạy chế độ chặn ghi.
module.exports = async ({ page, log, reqs }) => {
  const OUT = process.env.OUT;
  await page.waitForTimeout(4000);
  await page.getByText('Lưu kho', { exact: true }).first().click(); await page.waitForTimeout(1200);
  await page.getByText('Sổ kho/Thẻ kho', { exact: true }).first().click(); await page.waitForTimeout(5000);
  log('> URL', page.url());
  log('> TABS', JSON.stringify(await page.locator('button:visible').allTextContents()));
  log('> ROWS', (await page.locator('tbody tr:visible').count()));
  await page.getByRole('button', { name: /Tổng hợp thẻ/ }).first().click(); await page.waitForTimeout(2500);
  log('> DIALOG', JSON.stringify(await page.locator('.p-dialog:visible, [role=dialog]:visible, [role=alertdialog]:visible').allTextContents()));
  await page.screenshot({ path: `${OUT}/tk-sum-probe.png`, fullPage: true });
};
