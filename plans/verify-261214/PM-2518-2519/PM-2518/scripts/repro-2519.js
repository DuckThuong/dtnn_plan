'use strict';
/* CHỈ ĐỌC (PM-2519): mở BBKK Dự thảo 37593 ở chế độ sửa, xoá dòng Tổ kiểm kê TRÊN GIAO DIỆN (chưa lưu), bấm Lưu.
   Mọi PUT/PATCH/DELETE và POST ghi bị pw.js chặn (abort) => không ghi được dữ liệu. */
const path = require('path');
const fs = require('fs');
const { open, WEB } = require('./pw');
const OUT = path.resolve(__dirname, '..', '..', 'PM-2519');
const URL = WEB + '/document-dynamic/menu/NHAP_HANG_QT/37593?docCode=BBKK&mode=edit&goods=LT&method=NHAP_CLKK_DK&treeRoot=21922';
(async () => {
  const s = await open({ outDir: OUT });
  const calls = [];
  s.page.on('request', (q) => { const u = q.url(); if (u.startsWith(WEB) && /\/api\//.test(u) && q.method() !== 'GET') calls.push({ method: q.method(), url: u.replace(WEB, ''), body: (q.postData() || '').slice(0, 300) }); });
  try {
    await s.page.goto(URL, { waitUntil: 'domcontentloaded' });
    await s.page.waitForTimeout(10000);
    await s.page.screenshot({ path: path.join(OUT, 'anh-1-form-sua.png') });
    const card = s.page.locator('section, div').filter({ has: s.page.getByText(/^\s*Tổ kiểm kê\s*$/) }).filter({ has: s.page.locator('table') }).last();
    for (let i = 0; i < 6; i++) {
      const del = card.locator('button:has(i[class*="trash"]), button:has(svg[class*="trash"]), button[title*="Xóa"], button[title*="Xoá"], [aria-label*="Xóa"], [aria-label*="Xoá"], .pi-trash, [class*="delete"]').first();
      if (!(await del.count())) break;
      await del.click(); await s.page.waitForTimeout(800);
      const ok = s.page.getByRole('button', { name: /^(Đồng ý|Xác nhận|Có|OK)$/i }).first();
      if (await ok.count() && await ok.isVisible()) { await ok.click(); await s.page.waitForTimeout(800); }
    }
    await card.scrollIntoViewIfNeeded().catch(() => {});
    await s.page.screenshot({ path: path.join(OUT, 'anh-2-to-kiem-ke-trong.png') });
    const mark = calls.length;
    const saveBtn = s.page.locator('button:visible').filter({ hasText: /^\s*Lưu\s*$/ });
    console.log('so nut Luu:', await saveBtn.count());
    await saveBtn.last().click({ timeout: 10000 });
    await s.page.waitForTimeout(2500);
    await s.page.screenshot({ path: path.join(OUT, 'anh-3-sau-bam-luu.png') });
    const toasts = await s.page.locator('[class*="toast"], [role="alert"], [class*="message"], [class*="error"]').allInnerTexts();
    const out = { toastsVaLoi: [...new Set(toasts.map((t) => t.trim()).filter((t) => t && t.length < 300))], requestGhiSauBamLuu: calls.slice(mark), requestBiChan: s.blocked };
    fs.writeFileSync(path.join(OUT, 'ket-qua-bam-luu.json'), JSON.stringify(out, null, 2), 'utf8');
    console.log(JSON.stringify(out, null, 1));
  } catch (e) { console.log('LOI', e.message.split('\n')[0]); await s.page.screenshot({ path: path.join(OUT, 'anh-loi.png') }).catch(() => {}); }
  await s.close();
})();
