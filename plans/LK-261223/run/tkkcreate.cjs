// V99/V100 — tạo 1 Thẻ kiểm kê Dự thảo MỚI qua menu (người tạo = người đăng nhập). Chạy với ALLOW_WRITE=1.
// Chốt an toàn tầng mạng (đăng ký sau harness ⇒ chạy trước): chỉ cho qua GET / search / preview và ĐÚNG 1 POST stock-card/create;
// mọi ghi khác bị chặn. Request được cho qua dùng route.fallback() để đi tiếp vào route INV_LOCAL của harness (BE local).
module.exports = async ({ page, ctx, log }) => {
  const OUT = process.env.OUT; const LOC = process.env.LOC || 'VT.N_Lô 2'; const GOODS = process.env.GOODS || 'Muối trắng';
  let created = false; const net = [];
  await ctx.route('**/api/**', (r) => {
    const q = r.request(), u = q.url(), m = q.method();
    if (m === 'GET' || /\/(search|preview|signer-plan-preview|options|field-options|lookup|tree|count|resolve)(\?|$|\/)/.test(u)) return r.fallback();
    if (m === 'POST' && /inventory\/api\/stock-card\/create$/.test(u) && !created) { created = true; return r.fallback(); }
    log('> SAFE-BLOCK', m, u); return r.abort();
  });
  page.on('response', async (r) => {
    const u = r.url(); if (!/inventory\/api\/stock-card\/create/.test(u)) return;
    try { net.push({ status: r.status(), body: await r.text() }); } catch {}
  });
  const grid = async () => page.evaluate(() => [...document.querySelectorAll('tbody tr')].filter((r) => r.offsetParent).map((r) => [...r.querySelectorAll('td')].map((c) => (c.querySelector('input') ? 'INPUT:' + c.querySelector('input').value : c.innerText).replace(/\s+/g, ' ').trim().slice(0, 50))));
  await page.waitForTimeout(4000);
  await page.getByText('Lưu kho', { exact: true }).first().click(); await page.waitForTimeout(1200);
  await page.getByText('Thẻ kiểm kê', { exact: true }).first().click(); await page.waitForTimeout(4000);
  await page.getByRole('button', { name: GOODS, exact: true }).first().click(); await page.waitForTimeout(3000);
  await page.getByRole('button', { name: /Thêm mới/ }).first().click(); await page.waitForTimeout(4000);
  const tree = page.locator('#locationId').locator('xpath=ancestor::*[contains(@class,"p-treeselect")][1]'); await tree.click(); await page.waitForTimeout(1200);
  const filt = page.locator('.p-treeselect-overlay input, .p-treeselect-panel input').first();
  if (await filt.count()) { await filt.fill(LOC); await page.waitForTimeout(1500); }
  const labs = page.locator('.p-tree-node-label, .p-treenode-label'); const all = await labs.allInnerTexts();
  const idx = all.findIndex((t) => t.trim() === LOC); log('> TREE', JSON.stringify(all), idx);
  if (idx < 0) throw new Error('khong thay ' + LOC);
  await labs.nth(idx).click({ force: true }); await page.waitForTimeout(5000);
  log('> LOC', (await tree.innerText()).trim());
  log('> PRICES', JSON.stringify(await page.locator('.stock-card-detail__price-list [role=option]').allInnerTexts()), 'GRID', JSON.stringify(await grid()));
  const qtys = page.locator('tbody input[aria-label*="hực tế"]'); const n = await qtys.count(); log('> SO DONG', n);
  if (!n) throw new Error('lo khong co dong ton — doi LOC');
  for (let i = 0; i < n; i++) { await qtys.nth(i).fill(String(100 + i)); await qtys.nth(i).blur(); }
  const desc = page.locator('textarea').first(); if (await desc.count()) await desc.fill('E2E LK-261223 V99/V100 — thẻ thử luật nhìn thấy Chờ duyệt (thuongtd6)');
  await page.screenshot({ path: `${OUT}/tkk-create-form.png`, fullPage: true });
  await page.locator('button[type=submit]').filter({ hasText: /^\s*Lưu\s*$/ }).first().click(); await page.waitForTimeout(6000);
  log('> TOAST', JSON.stringify(await page.locator('.p-toast-message:visible').allTextContents()));
  const c = net[0]; if (!c) throw new Error('khong co request create');
  const d = (JSON.parse(c.body).data) || JSON.parse(c.body);
  log('> CREATE', c.status, JSON.stringify({ id: d.stockCardId, cardNo: d.cardNo, status: d.approvalStatus, createdBy: d.createdBy, warehouseId: d.warehouseId, err: d.detail }));
};
