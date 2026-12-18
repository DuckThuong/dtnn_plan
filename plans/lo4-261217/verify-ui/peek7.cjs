const OUT = __dirname + '/out';
module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + process.env.URL); await page.waitForTimeout(8000);
  await page.locator('.p-select').nth(3).click(); await page.waitForTimeout(1200); await page.locator('[role=option]').first().click(); await page.waitForTimeout(5000);
  await page.mouse.move(1100, 600);
  for (let i = 1; i <= 3; i++) { await page.mouse.wheel(0, 650); await page.waitForTimeout(800); await page.screenshot({ path: `${OUT}/lnk-scroll${i}.png` }); }
};
