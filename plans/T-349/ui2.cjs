module.exports = async ({ page, log, BASE, reqs }) => {
  const out = __dirname; const fs = require('fs');
  const click = async (loc) => { await loc.click(); await page.waitForTimeout(3000); };
  await page.setViewportSize({ width: 1600, height: 1100 });
  await page.goto(BASE + '/');
  await page.getByText('Quản lý nhập hàng', { exact: true }).first().waitFor({ timeout: 120000 });
  await page.waitForTimeout(3000);
  await click(page.getByText('Quản lý nhập hàng', { exact: true }).first());
  await click(page.getByText('Nhập hàng', { exact: true }).first());
  await click(page.getByText('Lương thực', { exact: true }).first());
  await click(page.getByText('Nhập khác', { exact: true }).first());
  // mở QĐ CŨ 20 (Đã thay thế)
  await click(page.getByText('20/QĐ-CC-KV3', { exact: true }).first());
  await page.getByText('Tiến trình nhập hàng').first().waitFor({ timeout: 120000 });
  await page.waitForTimeout(6000);
  const treeTxt = async () => (await page.locator('cdtnn-process-tree').first().innerText()).replace(/\n+/g, ' | ');
  log('A1 URL(mở từ QĐ cũ)', page.url().replace(BASE, '').slice(0, 90));
  log('A1 TREE', (await treeTxt()).slice(0, 330));
  await page.screenshot({ path: out + '/ui-A1-mo-tu-qd-cu.png' });
  // click node cũ trong cây
  const oldNode = page.locator('cdtnn-process-tree').first().getByText('(20/QĐ-CC-KV3)').first();
  await oldNode.click(); await page.waitForTimeout(5000);
  const body = await page.locator('body').innerText();
  log('A2 mở node cũ: URL', page.url().replace(BASE, '').slice(0, 60), '| số văn bản field có 20/QĐ-CC-KV3:', body.includes('20/QĐ-CC-KV3'));
  const btns = await page.locator('button:visible').evaluateAll(e => e.map(x => (x.innerText || x.getAttribute('aria-label') || '').trim()).filter(Boolean));
  log('A2 nút hiển thị', JSON.stringify([...new Set(btns)].slice(0, 25)));
  log('A2 inputs editable', await page.locator('input:visible:not([readonly]):not([disabled]), textarea:visible:not([readonly]):not([disabled])').count());
  await page.screenshot({ path: out + '/ui-A2-node-cu-chi-doc.png' });
  // F5
  await page.reload(); await page.getByText('Tiến trình nhập hàng').first().waitFor({ timeout: 120000 }); await page.waitForTimeout(6000);
  log('A3 sau F5 URL', page.url().replace(BASE, '').slice(0, 60));
  log('A3 sau F5 TREE', (await treeTxt()).slice(0, 330));
  await page.screenshot({ path: out + '/ui-A3-sau-F5.png' });
  // ⊕ Lệnh nhập kho
  reqs.length = 0;
  await page.locator('button[aria-label="Thêm mới Lệnh nhập kho"]').first().click();
  await page.waitForTimeout(12000);
  log('B1 URL', page.url().replace(BASE, '').slice(0, 120));
  const b = await page.locator('body').innerText();
  log('B1 form text', b.replace(/\n+/g, ' | ').slice(0, 900));
  await page.screenshot({ path: out + '/ui-B1-lnk-moi.png', fullPage: true });
  fs.writeFileSync(out + '/ui-B1-reqs.json', JSON.stringify(reqs, null, 1));
};
