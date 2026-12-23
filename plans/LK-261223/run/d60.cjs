// D60 — Thẻ lô hàng: Thủ kho theo Phân quyền kho kế thừa, dừng ở Điểm kho. CHỈ ĐỌC (harness chặn ghi).
// LOC = nhãn nút lô cần lọc; GOODS = nhãn nút loại hàng.
module.exports = async ({ page, log, BASE }) => {
  const OUT = process.env.OUT; const LOC = process.env.LOC || 'E2E1117NDK Lô muoi-dcnb'; const GOODS = process.env.GOODS || 'Muối trắng';
  const net = [];
  page.on('request', (r) => { if (/lot-card\/search/.test(r.url())) log('> REQ', r.method(), r.url().replace(/^.*\/api\//, ''), r.postData()); });
  page.on('response', async (r) => { if (/lot-card\/search/.test(r.url())) { let t = ''; try { t = await r.text(); } catch {} net.push({ status: r.status(), body: t }); } });
  await page.waitForTimeout(3000);
  await page.goto(BASE + '/storage/the-lo-hang'); await page.waitForTimeout(6000);
  const gb = page.getByRole('button', { name: GOODS, exact: true }).first();
  if (await gb.count()) { await gb.click(); await page.waitForTimeout(3000); }
  await page.locator('#lotCardLocation').locator('xpath=ancestor::*[contains(@class,"p-treeselect")][1]').click(); await page.waitForTimeout(1500);
  const filt = page.locator('.p-treeselect-overlay input, .p-treeselect-panel input').first();
  if (await filt.count()) { await filt.fill(LOC); await page.waitForTimeout(2000); }
  const labs = page.locator('.p-tree-node-label, .p-treenode-label'); const all = await labs.allInnerTexts(); log('> TREE-LABELS', JSON.stringify(all.slice(0, 12)));
  const idx = all.findIndex((t) => t.trim().endsWith(LOC)); if (idx < 0) throw new Error('khong thay nut ' + LOC); await labs.nth(idx).click({ force: true, timeout: 5000 }).catch(async (e) => { log('> force-click fail, dispatch', e.message.split('\n')[0]); await labs.nth(idx).dispatchEvent('click'); });
  await page.waitForTimeout(1500);
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  log('> SELECTED', JSON.stringify(await page.locator('#lotCardLocation').locator('xpath=ancestor::*[contains(@class,"p-treeselect")][1]').innerText()));
  // bỏ chặn Từ ngày (thẻ có thể bắt đầu nhập trước 01/12): bấm X xoá
  for (const id of ['#lotCardFromDate']) {
    const clr = page.locator(id).locator('xpath=ancestor::*[contains(@class,"p-datepicker")][1]').locator('.p-datepicker-clear-icon, [data-pc-section="clearicon"]').first();
    if (await clr.count()) await clr.click({ force: true }); else await page.locator(id).fill('');
  }
  await page.waitForTimeout(800);
  const before = net.length;
  await page.locator('form.lot-card-list__filter button[type="submit"]').first().click({ timeout: 10000 });
  for (let i = 0; i < 30 && net.length === before; i++) await page.waitForTimeout(1000);
  await page.waitForTimeout(2500);
  const last = net[net.length - 1]; let rows = [];
  try { const j = JSON.parse(last.body); rows = j.data?.content || j.data?.items || j.data || []; } catch {}
  log('> RESP-BODY', last && last.body.slice(0, 1500));
  log('> RESP status', last && last.status, 'rows', Array.isArray(rows) ? rows.length : typeof rows);
  for (const r of (Array.isArray(rows) ? rows : [])) {
    const keeper = r.keeperName ?? r.keeper ?? r.storekeeper ?? '';
    log('> ROW', JSON.stringify({ lot: r.lotName, lotId: r.warehouseId, decisionNo: r.decisionNo, branchKey: r.branchKey, keeperCount: keeper ? keeper.split(', ').length : 0 }));
    log('> KEEPER', keeper);
  }
  if (Array.isArray(rows) && rows[0]) log('> ROW0-KEYS', Object.keys(rows[0]).join(','));
  const ths = await page.locator('table thead th').allInnerTexts(); log('> TH', JSON.stringify(ths));
  const ki = ths.findIndex((t) => /Thủ kho/i.test(t));
  const trs = page.locator('table tbody tr'); const cnt = await trs.count();
  for (let i = 0; i < Math.min(cnt, 5); i++) { const tds = await trs.nth(i).locator('td').allInnerTexts(); log('> DOM-ROW', i, 'keeperCell=', JSON.stringify(ki >= 0 ? tds[ki] : tds)); }
  await page.screenshot({ path: `${OUT}/d60-the-lo-hang.png`, fullPage: true });
};
