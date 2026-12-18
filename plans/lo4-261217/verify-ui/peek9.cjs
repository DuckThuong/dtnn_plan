module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + process.env.URL); await page.waitForTimeout(9000);
  await page.locator('p-treeselect').first().click(); await page.waitForTimeout(1500);
  log('FILTER INPUT', await page.locator('.p-treeselect-overlay input, .p-tree-filter, input[role=searchbox], .p-treeselect-filter').count());
  log('OVERLAY HTML', (await page.locator('.p-treeselect-overlay, .p-overlay').first().evaluate((e) => e.outerHTML.slice(0, 1500))));
};
