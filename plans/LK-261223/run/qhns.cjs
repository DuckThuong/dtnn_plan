// QHNS-SO — In sổ Thẻ kho: Mã QHNS = phiếu nhập/xuất mới nhất có giá trị trong khoảng in. CHỈ ĐỌC (harness chặn ghi).
// Lô 02-1 (WAREHOUSE_ID 35) × đơn giá 10.000, 4 khoảng in. UI: Lưu kho > Sổ kho/Thẻ kho > In sổ; đối chiếu GET bin-card/book (BE local).
const CASES = [
  { name: 'C1', from: '18/11/2026', to: '18/11/2026', iso: ['2026-11-18', '2026-11-18'] },
  { name: 'C2', from: '18/11/2026', to: '19/11/2026', iso: ['2026-11-18', '2026-11-19'] },
  { name: 'C3', from: '01/11/2026', to: '23/12/2026', iso: ['2026-11-01', '2026-12-23'] },
  { name: 'C4', from: '01/12/2026', to: '23/12/2026', iso: ['2026-12-01', '2026-12-23'] },
];
module.exports = async ({ page, log, api }) => {
  const OUT = process.env.OUT; const LOC = 'Lô 02-1'; const PATH_HINT = 'Ngăn 02'; const PRICE = '10.000';
  for (const c of CASES) {
    const r = await api('GET', `/inventory/api/bin-card/book?warehouseId=35&unitPrice=10000&fromDate=${c.iso[0]}&toDate=${c.iso[1]}&goodsCategoryId=77`);
    const d = r.body && r.body.data;
    log('> API', c.name, r.status, 'budgetRelCode=', JSON.stringify(d && d.budgetRelCode), 'rows=', JSON.stringify((d && d.rows || []).map((x) => [x.voucherNo || x.importVoucherNo || x.exportVoucherNo, x.ioDate || x.voucherIoDate])));
  }
  const net = [];
  page.on('response', async (r) => { const u = r.url(); if (/bin-card\/book\?/.test(u)) { let t = ''; try { t = await r.text(); } catch {} net.push({ url: u.replace(/^.*\/api\//, ''), status: r.status(), body: t }); } });
  await page.waitForTimeout(4000);
  await page.getByText('Lưu kho', { exact: true }).first().click(); await page.waitForTimeout(1200);
  await page.getByText('Sổ kho/Thẻ kho', { exact: true }).first().click(); await page.waitForTimeout(5000);
  await page.getByRole('button', { name: /In sổ/ }).first().click(); await page.waitForTimeout(2500);
  await page.locator('#bookLocation').locator('xpath=ancestor::*[contains(@class,"p-treeselect")][1]').click(); await page.waitForTimeout(1200);
  const filt = page.locator('.p-treeselect-overlay input, .p-treeselect-panel input').first();
  if (await filt.count()) { await filt.fill(LOC); await page.waitForTimeout(2000); }
  const labs = page.locator('.p-tree-node-label, .p-treenode-label'); const all = await labs.allInnerTexts(); log('> TREE-LABELS', JSON.stringify(all.slice(0, 30)));
  // Lô 02-1 dưới Ngăn 02 của Điểm kho Phúc Lý: lấy nhãn Lô 02-1 đầu tiên sau nhãn chứa PATH_HINT
  let idx = -1; let seenHint = false; let seenSite = false;
  for (let i = 0; i < all.length; i++) { const t = all[i].trim(); if (t.includes('Phúc Lý')) seenSite = true; if (seenSite && t.endsWith(PATH_HINT)) seenHint = true; if (seenHint && t === LOC) { idx = i; break; } }
  if (idx < 0) throw new Error('khong thay nut ' + LOC);
  await labs.nth(idx).click({ force: true, timeout: 5000 }).catch(async () => { await labs.nth(idx).dispatchEvent('click'); });
  await page.waitForTimeout(2500);
  log('> SELECTED', JSON.stringify(await page.locator('#bookLocation').locator('xpath=ancestor::*[contains(@class,"p-treeselect")][1]').innerText()));
  await page.locator('#bookUnitPrice').locator('xpath=ancestor::*[contains(@class,"p-select")][1]').click(); await page.waitForTimeout(800);
  const op = page.getByRole('option', { name: PRICE, exact: true }).first(); log('> PRICE-OPTIONS', JSON.stringify(await page.getByRole('option').allInnerTexts())); if (await op.count()) await op.click(); await page.waitForTimeout(800);
  for (const c of CASES) {
    for (const [id, v] of [['#bookFromDate', c.from], ['#bookToDate', c.to]]) { const inp = page.locator(id); await inp.click(); await inp.fill(''); await inp.pressSequentially(v, { delay: 20 }); await page.keyboard.press('Escape'); await page.waitForTimeout(300); }
    const before = net.length;
    await page.locator('.bin-card-book__actions button[type="submit"]').first().click();
    for (let i = 0; i < 20 && net.length === before; i++) await page.waitForTimeout(1000);
    await page.waitForTimeout(2000);
    const last = net[net.length - 1];
    const sheet = page.locator('.bin-card-sheet').first();
    const txt = (await sheet.count()) ? (await sheet.innerText()) : '';
    log('> UI', c.name, c.from, '-', c.to, 'REQ', last && last.url, 'status', last && last.status);
    log('> UI', c.name, 'SHEET-QHNS', JSON.stringify((txt.match(/Mã QHNS:[^\n]*/) || [''])[0]), 'KY', JSON.stringify((txt.match(/Từ ngày[^\n]*/) || [''])[0]));
    log('> UI', c.name, 'SHEET-ROWS', JSON.stringify((txt.match(/[^\n]*(PNK|PXK)\/[^\n]*/g) || []).slice(0, 8)));
    await page.screenshot({ path: `${OUT}/qhns-${c.name}.png`, fullPage: true });
  }
};
