// Dò nút hành động trên dòng thẻ (chỉ đọc)
module.exports = async ({ page, log }) => {
  await page.waitForTimeout(4000);
  await page.getByText('Lưu kho', { exact: true }).first().click(); await page.waitForTimeout(1200);
  await page.getByText('Sổ kho/Thẻ kho', { exact: true }).first().click(); await page.waitForTimeout(5000);
  if (process.env.TAB) { await page.getByRole('button', { name: process.env.TAB }).first().click(); await page.waitForTimeout(3000); }
  const row = page.locator('tbody tr:visible').filter({ hasText: process.env.VNO || 'PNK/0003/2026/CC-KV3' }).first();
  log('> ROW', (await row.textContent()).replace(/\s+/g, ' '));
  log('> ROWHTML', (await row.evaluate(e => [...e.querySelectorAll('button,a,[role=button],i,svg')].map(b => `${b.tagName}|${b.getAttribute('aria-label')}|${b.getAttribute('title')}|${b.getAttribute('ptooltip')}|${b.className && b.className.baseVal === undefined ? b.className : ''}`).join('\n'))));
  log('> HEAD', JSON.stringify(await page.locator('thead th:visible').allTextContents()));
};
