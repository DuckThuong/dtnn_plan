'use strict';
// node c2-act.cjs <USER_PREFIX> <nút> <tên-ảnh> [nút2 ảnh2 ...]: mở 37743 chế độ xem, bấm lần lượt các nút, chụp ảnh, in toast + yêu cầu ghi
const { open } = require('../nhom-C/lib.cjs');
const A = __dirname + '/anh';
(async () => {
  const [uk, ...acts] = process.argv.slice(2);
  const { b, page, BASE } = await open(uk);
  page.on('response', (r) => { if (r.request().method() !== 'GET') console.log('RESP', r.status(), r.request().method(), r.url().replace(/^https?:\/\/[^/]+/, '')); });
  try {
    await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/' + (process.env.DOCID || '37743') + '?docCode=BBXNKL&mode=view&goods=LT&method=NHAP_DTHAU&treeRoot=22040', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(9000);
    await page.screenshot({ path: A + '/c2-10-xem.png' });
    const FILE = process.env.UPFILE;
    for (let i = 0; i < acts.length; i += 2) {
      await page.locator('button', { hasText: acts[i] }).first().click(); await page.waitForTimeout(4000);
      if (acts[i] === 'Gửi duyệt' && FILE) { const dlg = page.locator('.p-dialog').last(); const di = dlg.locator('input[placeholder=\'dd/mm/yyyy\']'); await di.click(); await di.pressSequentially('11/12/2026', { delay: 60 }); await page.waitForTimeout(500); await dlg.getByText('Hình thức trình ký').click(); await page.waitForTimeout(500); const [fc] = await Promise.all([page.waitForEvent('filechooser'), dlg.getByText('Tải lên hoặc kéo tài liệu').click()]); await fc.setFiles(FILE); await page.waitForTimeout(3000); await page.screenshot({ path: A + '/c2-12-dialog-da-dien.png' }); await dlg.locator('button', { hasText: 'Xác nhận' }).click(); await page.waitForTimeout(8000); await page.screenshot({ path: A + '/c2-13-sau-xac-nhan.png' }); console.log('TOAST', await page.evaluate(() => Array.from(document.querySelectorAll('.p-toast-message')).map((e)=>e.innerText.trim().replace(/\s+/g,' ')).join(' || '))); }
      await page.screenshot({ path: A + '/' + acts[i + 1] + '.png' });
      if (acts[i] === 'Hủy văn bản') { await page.locator('.p-dialog textarea, .p-dialog input').first().fill('E2E-261211-C2 dọn để lập bản pdf/docx'); await page.locator('button', { hasText: 'Xác nhận hủy' }).click(); await page.waitForTimeout(6000); await page.screenshot({ path: A + '/c2-31-sau-huy.png' }); }
      console.log(acts[i], '=> dialog/toast:', await page.evaluate(() => Array.from(document.querySelectorAll('.p-toast-message, .p-dialog, [role=dialog]')).map((e)=>e.innerText.trim().replace(/\s+/g,' ').slice(0,400)).join(' || ')));
      console.log('buttons:', await page.evaluate(() => Array.from(document.querySelectorAll('.p-dialog button, [role=dialog] button')).map((e)=>e.innerText.trim()).filter(Boolean).join(' | ')));
    }
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });





