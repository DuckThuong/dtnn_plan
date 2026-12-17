// T-439 phần B: popup mở từ cây Quản lý nhập hàng (AC-4) và chứng từ nhập hàng 4 trạng thái (AC-2). Chỉ đọc.
const fs = require('fs');
const buttons = async (dlg) => (await dlg.locator('button:visible').evaluateAll((b) => b.map((x) => (x.innerText || x.getAttribute('aria-label') || '').trim()))).filter(Boolean);
const dl = async (page, loc) => { const [f] = await Promise.all([page.waitForEvent('download', { timeout: 90000 }), loc.click()]); const b = fs.readFileSync(await f.path()); return `${f.suggestedFilename()} | ${b.length} byte | đầu tệp ${JSON.stringify(b.subarray(0, 4).toString('latin1'))}`; };
module.exports = async ({ page, log, BASE }) => {
  const popup = async (tag) => {
    const b = page.locator('button', { hasText: /^\s*Xem văn bản\s*$/ }).first(); await b.waitFor({ timeout: 90000 }); await page.waitForTimeout(6000); await b.click();
    const dlg = page.locator('.doc-print-dialog').last(); await dlg.waitFor({ timeout: 30000 }); await page.waitForTimeout(12000);
    log('NÚT POPUP', JSON.stringify(await buttons(dlg)));
    for (const id of ['preview-download-word', 'preview-export-pdf']) { const l = dlg.getByTestId(id); if (await l.count()) log(id, '→', await dl(page, l)); }
  };
  for (const c of (process.env.TREE || '').split(';').filter(Boolean)) {
    const [goods, method, no, id] = c.split('|'); log('\n### CÂY', no, id);
    try {
      await page.goto(BASE + '/'); const t = (x) => page.getByText(x, { exact: true }).first();
      await t('Quản lý nhập hàng').waitFor({ timeout: 180000 }); await page.waitForTimeout(3000);
      for (const x of ['Quản lý nhập hàng', 'Nhập hàng', goods, method]) { await t(x).click(); await page.waitForTimeout(3500); }
      const s = page.locator('input[placeholder*="Tìm"]').first(); if (!(await t(no).count()) && await s.count()) { await s.fill(no); await s.press('Enter'); await page.waitForTimeout(6000); }
      await t(no).click(); await page.waitForTimeout(12000); log('URL', page.url().replace(BASE, ''));
      const tree = page.locator('cdtnn-process-tree').first();
      if (await tree.count()) { log('CÂY', (await tree.innerText()).replace(/\n+/g, ' | ').slice(0, 300)); const n = tree.getByText(no).first(); if (await n.count()) { await n.click(); await page.waitForTimeout(6000); } }
      log('URL mở QĐ', page.url().replace(BASE, ''), 'khớp id', page.url().includes(id)); await popup();
    } catch (e) { log('LỖI', e.message.split('\n').slice(0, 3).join(' ')); await page.screenshot({ path: `${__dirname}/err-cay-${id}.png` }); }
  }
  for (const c of (process.env.DOCS || '').split(';').filter(Boolean)) {
    const [st, no, id] = c.split('|'); log('\n### CHỨNG TỪ', st, no, id);
    try { await page.goto(BASE + '/document-dynamic/import/' + id); await page.waitForTimeout(9000); log('URL', page.url().replace(BASE, '')); await popup(); } catch (e) { log('LỖI', e.message.split('\n').slice(0, 3).join(' ')); await page.screenshot({ path: `${__dirname}/err-ct-${id}.png` }); }
  }
};
