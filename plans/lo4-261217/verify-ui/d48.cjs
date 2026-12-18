// D48 UI: LNK/PNK ĐCNB — nhập SL vượt/bằng trần WH_ASSIGN, bấm Lưu trên màn. Nháp lưu được thì xoá ngay (API, xoá mềm).
const fs = require('fs'); const OUT = __dirname + '/out';
const DOC = process.env.DOC || 'LNK', ROOT = process.env.ROOT || '36018', QTYS = (process.env.QTYS || '2001,2000').split(','), TAG = process.env.TAG || 'd48';
module.exports = async ({ page, api, log, BASE }) => {
  const url = `${BASE}/document-dynamic/menu/NHAP_HANG_QT/create?docCode=${DOC}&treeNode=chi-cuc-1-sp_${DOC}&goods=LT&method=NHAP_DCNB&treeRoot=${ROOT}`;
  const created = (process.env.CLEAN || '').split(',').filter(Boolean).map(Number);
  page.on('response', async (r) => { if (/business-minutes\/create$/.test(r.url().split('?')[0]) && r.request().method() === 'POST') { let b = ''; try { b = await r.text(); } catch {} const j = (() => { try { return JSON.parse(b); } catch { return null; } })(); log('  CREATE resp', r.status(), (j && j.data && j.data.docHeaderId) ? 'id=' + j.data.docHeaderId + ' ' + j.data.docNo : (j ? (j.detail || j.message || b).slice(0, 400) : b.slice(0, 300))); if (j && j.data && j.data.docHeaderId) created.push(j.data.docHeaderId); } });
  for (const qty of QTYS) {
    log('=== ' + DOC + ' SL=' + qty);
    await page.goto(url); await page.waitForTimeout(8000);
    const sel = page.locator('.p-select');
    // Số hợp đồng (LNK) — chọn option đầu nếu còn trống
    const hd = page.locator('label:has-text("Số hợp đồng")').locator("xpath=following::*[contains(concat(\" \",normalize-space(@class),\" \"),\" p-select \")][1]");
    if (await hd.count()) { const cur = (await hd.innerText()).trim(); if (!cur || /^Chọn/.test(cur)) { await hd.click(); await page.waitForTimeout(1200); await page.locator('[role=option]').first().click(); await page.waitForTimeout(4000); } log('  HOP DONG:', (await hd.innerText()).trim()); }
    // Vị trí lưu kho
    const kho = page.locator('p-treeselect'); await kho.first().click(); await page.waitForTimeout(1500);
    const expandAll = async () => { for (let t = 0; t < 8; t++) { const tg = page.locator('.p-tree-node-toggle-button[aria-label*="xpand"], .p-tree-toggler').filter({ has: page.locator('svg, i') }); const n = await page.locator('[role=treeitem][aria-expanded=false]').count(); if (!n) break; await page.locator('[role=treeitem][aria-expanded=false] > .p-tree-node-content .p-tree-node-toggle-button, [role=treeitem][aria-expanded=false] > .p-tree-node-content .p-tree-toggler').first().click().catch(() => null); await page.waitForTimeout(500); } };
    const flt = page.locator('.p-treeselect-overlay input').first(); await flt.fill(process.env.KHO || 'A2'); await page.waitForTimeout(2000);
    const ko = (await page.locator('[role=treeitem]').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').trim().slice(0, 70)); log('  KHO tree (loc):', JSON.stringify(ko.slice(0, 12)));
    await page.locator('[role=treeitem] .p-tree-node-content').filter({ hasText: new RegExp(process.env.KHO || 'A2') }).last().click(); await page.waitForTimeout(3000); await page.keyboard.press('Escape'); log('  KHO chon:', (await kho.first().innerText()).replace(/\s+/g, ' ').trim());
    // Căn cứ, ngày hiệu lực
    await page.locator('textarea').first().fill('T-462 E2E D48 nhap tran WH_ASSIGN (nhap tu xoa)'); 
    const dt = page.locator('label:has-text("Có giá trị đến hết ngày")').locator('xpath=following::input[1]'); await dt.click(); await dt.fill('31/12/2026'); await page.keyboard.press('Enter'); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    // Số lượng
    const row = page.locator('tr', { hasText: /Gạo tẻ trắng/ }).first(); const qi = row.locator('input').first(); await page.waitForTimeout(5000); await qi.click(); await qi.press('Control+A'); await qi.pressSequentially(qty, { delay: 120 }); log('  input ngay khi go xong=', await qi.inputValue()); await page.keyboard.press('Tab'); await page.waitForTimeout(1500); log('  input ngay sau Tab=', await qi.inputValue()); await page.waitForTimeout(3000); log('  input sau 3s=', await qi.inputValue());
    log('  hang/SL tren man:', (await row.innerText()).replace(/\s+/g, ' ').slice(0, 120), '| input=', await qi.inputValue());
    await page.screenshot({ path: `${OUT}/${TAG}-${qty}-truoc-luu.png` });
    const cr = page.waitForResponse((r) => /business-minutes\/create$/.test(r.url().split('?')[0]), { timeout: 60000 }).catch(() => null); await page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).last().click(); await cr; await page.waitForTimeout(3000);
    const msgs = await page.locator('.p-toast-message, [role=alert], .p-message, .p-dialog, [role=dialog]').allInnerTexts(); log('  THONG BAO tren man:', JSON.stringify(msgs.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean)));
    log('  URL sau Luu:', page.url().replace(BASE, ''));
    await page.screenshot({ path: `${OUT}/${TAG}-${qty}-sau-luu.png` });
  }
  for (const id of created) { const g = await api('GET', `/config-engine/api/business-minutes/${id}`); const d = g.body && g.body.data; log('DA LUU', id, d && d.docNo, d && d.approvalStatus, 'SL=', JSON.stringify(d && d.gridAttrs && d.gridAttrs.GOODS && d.gridAttrs.GOODS.map((x) => x.DOC_QTY || x.ACTUAL_QTY))); fs.appendFileSync(__dirname + '/tao-moi.tsv', ['DOC_HEADER', id, d && d.docNo, DOC, 'admin', new Date().toISOString(), 'T-462 D48 (xoa sau khi chay)'].join('\t') + '\n'); const del = await api('DELETE', `/config-engine/api/business-minutes/delete/${id}`); log('XOA', id, del.status); }
};










