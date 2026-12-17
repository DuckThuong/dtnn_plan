// CHỈ ĐỌC — thẻ CŨ: Thẻ KK không ở Dự thảo + Thẻ kho Đã duyệt; PDF render và dựng thử nhiều dòng qua /bin-card/preview (không ghi DB).
const fs = require('fs');
module.exports = async ({ page, api, log }) => {
  const OUT = process.env.OUT; const net = [];
  page.on('response', async (r) => { const u = r.url(); if (/stock-card\/search/.test(u)) { try { net.push(await r.json()); } catch {} } });
  const rows = page.locator('tbody tr:visible');
  await page.waitForTimeout(4000);
  await page.getByText('Lưu kho', { exact: true }).first().click(); await page.waitForTimeout(1200);
  await page.getByText('Thẻ kiểm kê', { exact: true }).first().click(); await page.waitForTimeout(6000);
  const names = await page.locator('button:visible').allInnerTexts();
  log('> TAB', JSON.stringify(names.map(s => s.trim()).filter(Boolean).slice(0, 8)));
  const list = (net.pop() || { data: { content: [] } }).data.content; log('> LIST', JSON.stringify(list.map(x => [x.stockCardId, x.cardNo, x.approvalStatus, x.budgetRelCode])));
  for (const st of ['DaDuyet', 'ChoDuyet', 'TuChoi', 'DuThao']) {
    const i = list.findIndex(x => x.approvalStatus === st); if (i < 0) continue;
    log('> NUT DONG', st, list[i].cardNo, JSON.stringify(await rows.nth(i).locator('button').evaluateAll(b => b.map(x => x.getAttribute('aria-label')))));
  }
  const i = list.findIndex(x => x.approvalStatus !== 'DuThao');
  if (i >= 0) { await rows.nth(i).getByRole('button', { name: /^Xem/ }).first().click(); await page.waitForTimeout(6000);
    log('> FORM THE CU', list[i].cardNo, 'nut:', JSON.stringify((await page.locator('dtnn-stock-card-page-header button').allInnerTexts()).map(s => s.trim())), 'so input ghi chu', await page.locator('tbody input[aria-label="Ghi chú"]').count(), 'QHNS', JSON.stringify(await page.locator('#budgetRelCode').inputValue()), 'disabled', await page.locator('#budgetRelCode').isDisabled(), 'CHAIN', JSON.stringify((await page.locator('dtnn-approval-chain-panel').innerText().catch(() => '')).replace(/\s+/g, ' ')));
    await page.screenshot({ path: `${OUT}/old-tkk.png`, fullPage: true }); }
  const get = async (u, f) => { const r = await api('GET', '/inventory/api/' + u); log('> RENDER', u, r.status, r.type, r.buf.length); if (/pdf/.test(r.type || '')) fs.writeFileSync(`${OUT}/${f}`, r.buf); };
  await get('stock-card/2653/render', 'old-tkk-2653.pdf'); await get('bin-card/2382/render', 'old-tk-2382.pdf'); await get('bin-card/2388/render', 'old-tk-2388.pdf');
  const c = (await api('GET', '/inventory/api/bin-card/2382')).body.data; log('> THE KHO CU', c.cardNo, c.approvalStatus, 'qhns', c.budgetRelCode, 'lines', (c.lines || []).length);
  const many = { ...c, budgetRelCode: 'QHNS-T427-PREVIEW-01', lines: Array.from({ length: 45 }, (_, k) => ({ ...c.lines[0], qty: 100 + k })) };
  const r = await api('POST', '/inventory/api/bin-card/preview', many); log('> PREVIEW 45 dong', r.status, r.type, r.buf.length); if (/pdf/.test(r.type || '')) fs.writeFileSync(`${OUT}/tk-preview-45.pdf`, r.buf);
};