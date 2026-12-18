module.exports = async ({ page, log }) => {
  await page.waitForTimeout(3000);
  await page.getByText(/C.n c. qu.n l. h.ng/i).first().click(); await page.waitForTimeout(3500);
  const t = await page.locator('table tbody tr').allInnerTexts();
  t.forEach((x,i)=>log(i, x.replace(/\s+/g,' ').slice(-70)));
};
