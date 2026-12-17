page.setDefaultTimeout(10000);
await page.getByText('Đóng', { exact: true }).first().click();
await page.waitForTimeout(1500);
return 'closed';
