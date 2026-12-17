// T-439 phần A: màn Căn cứ quản lý hàng, đi qua menu. Không ghi DEV: trạng thái "đã tải lên" và DELETE khi bấm Gỡ là mô phỏng ở trình duyệt.
const fs = require('fs');
const CASES = [['DuThao', 'E2E D20 T-425 ca 3', 38245], ['DaDuyet', '401/QĐ-CDTNN', 38255], ['ChoDuyet', '[QA-AUTO-MU-KH] QĐ giao NV nhập muối MTT', 20062], ['TuChoi', 'TESTUC-N5-VTKHAC-QD-02', 13008], ['DaHuy', 'MUỐI - NHẬP KH-CC-QĐGNVDK', 16254], ['KeHoach', 'T371-PM2543-NH-LT-01/QĐ-CDTNN', 38204]];
const buttons = async (dlg) => (await dlg.locator('button:visible').evaluateAll((b) => b.map((x) => (x.innerText || x.getAttribute('aria-label') || '').trim() + (x.disabled ? ' (khoá)' : '')))).filter(Boolean);
const dl = async (page, loc) => { const [f] = await Promise.all([page.waitForEvent('download', { timeout: 90000 }), loc.click()]); const b = fs.readFileSync(await f.path()); return `${f.suggestedFilename()} | ${b.length} byte | đầu tệp ${JSON.stringify(b.subarray(0, 4).toString('latin1'))}`; };
module.exports = async ({ page, ctx, api, log, BASE, auth }) => {
  const only = (process.env.ONLY || '').split(',').filter(Boolean);
  const open = async (no, id) => {
    await page.goto(BASE + '/');
    const m = page.getByText('Căn cứ quản lý hàng', { exact: true }).first(); await m.waitFor({ timeout: 180000 }); await page.waitForTimeout(2500); await m.click();
    const s = page.locator('input[placeholder*="Tìm theo số văn bản"]'); await s.waitFor(); await page.waitForTimeout(4000); await s.fill(no); await page.waitForTimeout(6000);
    let row = page.locator('tr', { hasText: no }); if (id === 20062) row = row.filter({ hasText: 'Chờ duyệt' }); row = row.first(); await row.waitFor({ timeout: 30000 });
    return row;
  };
  const popup = async () => {
    await page.locator('button', { hasText: /^\s*Xem văn bản\s*$/ }).first().waitFor({ timeout: 90000 }); await page.waitForTimeout(5000);
    await page.locator('button', { hasText: /^\s*Xem văn bản\s*$/ }).first().click();
    const dlg = page.locator('.doc-print-dialog').last(); await dlg.waitFor({ timeout: 30000 }); await page.waitForTimeout(12000); return dlg;
  };
  for (const [tag, no, id] of CASES) {
    if (only.length && !only.includes(tag)) continue; if (!no) { log('thiếu chuỗi tìm', tag); continue; }
    log('\n###', tag, no, id);
    try {
      let row = await open(no, id);
      if (['DaDuyet', 'KeHoach'].includes(tag)) {
        log('icon dòng', JSON.stringify(await row.locator('button').evaluateAll((b) => b.map((x) => x.getAttribute('aria-label')))));
        const more = row.locator('button').last();
        if (tag === 'DaDuyet') {
          await more.click(); await page.waitForTimeout(1000);
          const menu = page.locator('.cdtnn-action-popup-menu'); log('⋮', (await menu.innerText()).replace(/\n+/g, ' · '));
          log('⋮ Tải file →', await dl(page, menu.getByText('Tải file', { exact: true })));
          await more.click(); await page.waitForTimeout(800); await page.locator('.cdtnn-action-popup-menu').getByText('In', { exact: true }).click();
          const p = page.locator('.doc-print-dialog').last(); await p.waitFor(); await page.waitForTimeout(9000); log('⋮ In → popup', JSON.stringify(await buttons(p)));
          row = await open(no, id);
        }
      }
      await row.locator('button').first().click();
      await page.waitForURL('**/document-management/*', { timeout: 60000 }); log('URL', page.url().replace(BASE, ''), 'khớp id', page.url().includes('/' + id));
      const dlg = await popup(); log('NÚT POPUP', JSON.stringify(await buttons(dlg)));
      const w = dlg.getByTestId('preview-download-word'); const pdf = dlg.getByTestId('preview-export-pdf');
      if (await w.count()) log('TẢI (tệp văn bản) →', await dl(page, w)); if (await pdf.count()) log('TẢI (PDF) →', await dl(page, pdf));
      if (tag === 'DuThao') {
        const calls = []; let up = true;
        await ctx.route('**/draft-word**', async (r) => { const q = r.request(); calls.push(q.method() + ' ' + new URL(q.url()).pathname + ' header màn=' + Object.entries(q.headers()).filter(([k]) => /screen/i.test(k)).map((x) => x.join(':')).join());
          if (q.method() === 'DELETE') { up = false; return r.fulfill({ status: 200, contentType: 'application/json', body: '{"status":200,"data":null}' }); }
          if (/status/.test(q.url())) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 200, data: { uploaded: up } }) });
          return r.fallback(); });
        row = await open(no, id); await row.locator('button').first().click(); await page.waitForURL('**/document-management/*');
        const d2 = await popup(); log('[mô phỏng đã tải lên] NÚT', JSON.stringify(await buttons(d2)));
        await d2.getByTestId('preview-remove-word').click(); await page.waitForTimeout(1500);
        const c = page.locator('.p-dialog, [role="alertdialog"], [role="dialog"]').last(); const ct = await c.innerText(); if (/Xác nhận|chắc/i.test(ct)) { log('Hộp xác nhận', ct.replace(/\n+/g, ' | ').slice(0, 300)); await c.locator('button', { hasText: /Đồng ý|Xác nhận|Gỡ|Có/ }).last().click(); }
        await page.waitForTimeout(9000); log('[sau Gỡ] NÚT', JSON.stringify(await buttons(d2)), 'CALLS', JSON.stringify(calls)); await ctx.unroute('**/draft-word**');
      }
    } catch (e) { log('LỖI', e.message.split('\n').slice(0, 3).join(' ')); await page.screenshot({ path: `${__dirname}/err-${tag}.png` }); }
  }
  log('\n### BE thật (yêu cầu phải bị từ chối, không ghi)');
  for (const [m, p] of [['GET', '/26217/approved-file'], ['GET', '/38245/approved-file'], ['DELETE', '/26217/draft-word'], ['DELETE', '/38204/draft-word'], ['DELETE', '/38245/draft-word']]) {
    const r = await ctx.request.fetch(process.env.CE_LOCAL + '/api/business-minutes' + p, { method: m, headers: { authorization: auth, [process.env.SCREEN_H]: process.env.SCREEN_V } });
    const b = await r.json().catch(() => ({})); log(m, p, r.status(), b.detail);
  }
  for (const id of [38255, 38204]) { const r = await api('GET', `/config-engine/api/business-minutes/${id}/approved-file`); log('GET approved-file', id, r.status, r.type, r.buf.length); }
};
