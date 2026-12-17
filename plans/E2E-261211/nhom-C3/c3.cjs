'use strict';
// T-219 nhóm C3: PM-1995 + PM-2004 trên FE local :4400 (BE DEV). Mật khẩu chỉ đọc trong bộ nhớ (lib.cjs), không in.
// node c3.cjs <mode> [tag] ; env: DOCID, TAG, NAME, EXT
//  create  : lập BBXNKL mới, chọn Bên A T175 Chi cục trưởng, Lưu
//  edit    : mở bản đã lưu, Chỉnh sửa, đổi Họ tên Bên A sang NAME, Lưu
//  attach  : Chỉnh sửa, đính kèm png/pdf/docx vào lưới, Lưu
//  submit  : Gửi duyệt (ký ngoài) với tệp goc/e2e-261211-c.<EXT>
//  tai     : danh sách > Tổng kết nhập hàng > BB xác nhận KL CVHT > ⋮ > Tải file, tính SHA-256
//  huy     : Hủy văn bản (để lập bản kế)
//  xem     : chỉ xem, in Họ tên / Chức vụ Bên A
const { open, OUT } = require('./lib.cjs');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const MODE = process.argv[2]; const TAG = process.env.TAG || 'a'; const ID = process.env.DOCID;
const ROOT = process.env.E2E_ROOT || '21813';
const shot = (page, n, o) => page.screenshot({ path: path.join(OUT, `${TAG}-${n}.png`), ...(o || {}) });
const grp = (page, label) => page.locator('div.cmm-form-group').filter({ has: page.locator('label', { hasText: new RegExp('^\\s*' + label + '\\s*\\*?\\s*$') }) }).first();
const read = (page, l) => grp(page, l).evaluate((e) => (e.innerText + ' ' + Array.from(e.querySelectorAll('input,textarea')).map((i) => i.value).join(' ')).replace(/\s+/g, ' ').trim());
async function pick(page, label, optText) {
  const g = grp(page, label); await g.scrollIntoViewIfNeeded();
  await g.locator('.p-select, [role=combobox]').first().click(); await page.waitForTimeout(1200);
  const f = page.locator('.p-select-overlay input').first();
  if (optText && await f.count() && await f.isVisible()) { await f.fill(optText); await page.waitForTimeout(1200); }
  await page.locator('[role=option]').filter({ hasText: optText }).first().click(); await page.waitForTimeout(3000);
}
const viewUrl = (BASE) => BASE + `/document-dynamic/menu/NHAP_HANG_QT/${ID}?docCode=BBXNKL&mode=view&goods=LT&method=NHAP_DTHAU&treeRoot=${ROOT}`;
const toast = (page) => page.evaluate(() => Array.from(document.querySelectorAll('.p-toast-message')).map((e) => e.innerText.trim().replace(/\s+/g, ' ')).join(' || '));
(async () => {
  const { b, page, BASE } = await open('DTNN_ADMIN');
  page.on('request', (q) => { if (q.method() === 'PUT' && /update|business-minutes/.test(q.url())) { try { const j = JSON.parse(q.postData()); console.log('PUT party_a:', JSON.stringify(JSON.stringify(j).match(/"PARTY_A_REP_[A-Z]+":"[^"]*"/g))); } catch (e) { /* bỏ */ } } });
  page.on('response', async (r) => { if (r.request().method() !== 'GET' && !/login|token|field-options/.test(r.url())) console.log('RESP', r.request().method(), r.url().replace(/^https?:\/\/[^/]+/, '').split('?')[0], r.status(), r.status() >= 400 ? (await r.text().catch(() => '')).slice(0, 400) : ''); });
  try {
    if (MODE === 'create') {
      await page.goto(BASE + `/document-dynamic/menu/NHAP_HANG_QT/create?docCode=BBXNKL&treeNode=chi-cuc-1-sp_BBXNKL&goods=LT&method=NHAP_DTHAU&treeRoot=${ROOT}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(12000); await shot(page, '01-form-moi');
      await grp(page, 'Nội dung công việc').locator('input').fill(process.env.CONTENT || 'E2E-261211-C3 PM-1995 PM-2004');
      await grp(page, 'Ngày lập biên bản').locator('input').fill('11/12/2026'); await page.keyboard.press('Escape');
      await grp(page, 'Địa điểm').locator('input').first().fill('E2E-261211-C3 Kho Phúc Lý');
      await grp(page, 'Đơn vị/vị trí lưu kho').scrollIntoViewIfNeeded();
      await grp(page, 'Đơn vị/vị trí lưu kho').locator('.p-treeselect, p-treeselect, .p-select, .cmm-tree-select').first().click(); await page.waitForTimeout(2500);
      const KHO = process.env.E2E_KHO || 'E2E1114BLK NK BG lt-dthau';
      await page.locator('.p-tree-node-label, .p-treenode-label, [role=treeitem]').filter({ hasText: new RegExp('^\\s*' + KHO + '\\s*$') }).first().click(); await page.waitForTimeout(3000);
      await pick(page, 'Bên A — Họ tên', process.env.NAME || 'T175 Chi cục trưởng');
      await grp(page, 'Mô tả khối lượng công việc hoàn thành').locator('textarea').fill('E2E-261211-C3 mô tả khối lượng');
      await page.getByRole('button', { name: /Thêm dòng/ }).first().click(); await page.waitForTimeout(1500);
      const ins = page.locator('table input'); await ins.nth(0).fill('E2E-261211-C3 hạng mục 1'); await ins.nth(1).fill('Gói'); await ins.nth(2).fill('1'); await page.keyboard.press('Tab');
      await page.waitForTimeout(1000);
      console.log('Ben A:', await read(page, 'Bên A — Họ tên'), '|', await read(page, 'Bên A — Chức vụ'));
      await grp(page, 'Bên A — Họ tên').scrollIntoViewIfNeeded(); await shot(page, '02-chon-ho-ten');
      await page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click(); await page.waitForTimeout(10000);
      console.log('URL sau Luu', page.url(), 'TOAST', await toast(page)); await shot(page, '03-sau-luu');
    } else if (MODE === 'xem') {
      await page.goto(viewUrl(BASE), { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(10000);
      console.log('XEM:', await read(page, 'Bên A — Họ tên'), '|', await read(page, 'Bên A — Chức vụ'));
      await grp(page, 'Bên A — Họ tên').scrollIntoViewIfNeeded(); await shot(page, process.env.STEP || '04-xem');
    } else if (MODE === 'edit') {
      await page.goto(viewUrl(BASE), { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(9000);
      await page.locator('button').filter({ hasText: /^\s*Chỉnh sửa\s*$/ }).first().click(); await page.waitForTimeout(8000);
      console.log('TRUOC:', await read(page, 'Bên A — Họ tên'), '|', await read(page, 'Bên A — Chức vụ'));
      await grp(page, 'Bên A — Họ tên').scrollIntoViewIfNeeded(); await shot(page, '05-sua-truoc');
      await pick(page, 'Bên A — Họ tên', process.env.NAME);
      console.log('SAU CHON:', await read(page, 'Bên A — Họ tên'), '|', await read(page, 'Bên A — Chức vụ'));
      await grp(page, 'Bên A — Họ tên').scrollIntoViewIfNeeded(); await shot(page, '06-sau-chon');
      await page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click(); await page.waitForTimeout(9000);
      console.log('URL sau Luu', page.url(), 'TOAST', await toast(page)); await shot(page, '07-sau-luu');
    } else if (MODE === 'attach') {
      await page.goto(viewUrl(BASE), { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(9000);
      await page.locator('button').filter({ hasText: /^\s*Chỉnh sửa\s*$/ }).first().click(); await page.waitForTimeout(7000);
      for (const ext of ['png', 'pdf', 'docx']) {
        await page.getByRole('button', { name: /Thêm dòng/ }).nth(1).click(); await page.waitForTimeout(1200);
        const row = page.locator('tr', { hasText: 'Chưa có file' }).first();
        const [fc] = await Promise.all([page.waitForEvent('filechooser'), row.locator('button').first().click()]);
        await fc.setFiles(path.join(__dirname, 'goc', 'e2e-261211-c.' + ext)); await page.waitForTimeout(3500);
      }
      await page.getByRole('button', { name: /Thêm dòng/ }).nth(1).scrollIntoViewIfNeeded(); await shot(page, '10-dinh-kem-3-tep');
      await page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click(); await page.waitForTimeout(9000);
      console.log('URL sau Luu', page.url(), 'TOAST', await toast(page)); await shot(page, '11-sau-luu-dinh-kem');
    } else if (MODE === 'submit') {
      const EXT = process.env.EXT || 'pdf'; const FILE = path.join(__dirname, 'goc', 'e2e-261211-c.' + EXT);
      await page.goto(viewUrl(BASE), { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(9000);
      await shot(page, '20-truoc-gui-duyet');
      await page.locator('button', { hasText: 'Gửi duyệt' }).first().click(); await page.waitForTimeout(4000);
      const dlg = page.locator('.p-dialog').last(); const di = dlg.locator("input[placeholder='dd/mm/yyyy']");
      await di.click(); await di.pressSequentially('11/12/2026', { delay: 60 }); await page.waitForTimeout(500);
      await dlg.getByText('Hình thức trình ký').click(); await page.waitForTimeout(500);
      const [fc] = await Promise.all([page.waitForEvent('filechooser'), dlg.getByText('Tải lên hoặc kéo tài liệu').click()]);
      await fc.setFiles(FILE); await page.waitForTimeout(3000); await shot(page, '21-popup-da-dien');
      await dlg.locator('button', { hasText: 'Xác nhận' }).click(); await page.waitForTimeout(9000);
      console.log('TOAST', await toast(page)); await shot(page, '22-sau-gui-duyet');
    } else if (MODE === 'huy') {
      await page.goto(viewUrl(BASE), { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(9000);
      await page.locator('button', { hasText: 'Hủy văn bản' }).first().click(); await page.waitForTimeout(3000);
      await page.locator('.p-dialog textarea, .p-dialog input').first().fill('E2E-261211-C3 dọn để lập bản kế'); await shot(page, '30-huy-vb');
      await page.locator('button', { hasText: 'Xác nhận hủy' }).click(); await page.waitForTimeout(6000); await shot(page, '31-sau-huy');
    } else if (MODE === 'tai') {
      const SO = process.env.SO; const DIR = path.join(__dirname, 'tai-ve'); fs.mkdirSync(DIR, { recursive: true });
      page.on('response', (r) => { const u = r.url(); if (/render|download/.test(u)) console.log('GET', r.status(), u.replace(/^https?:\/\/[^/]+/, ''), r.headers()['content-type'], r.headers()['content-disposition']); });
      await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT?goods=LT&method=NHAP_DTHAU', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(6000);
      await page.locator('p-tab', { hasText: 'Tổng kết nhập hàng' }).first().click(); await page.waitForTimeout(4000);
      await page.locator('p-tab', { hasText: 'BB xác nhận KL CVHT' }).first().click(); await page.waitForTimeout(6000);
      const inp = page.locator('input[placeholder="Nhập số biên bản"]').first();
      if (await inp.count()) { await inp.fill(SO); await inp.press('Enter'); await page.waitForTimeout(5000); }
      const row = page.locator('tr', { hasText: SO }).first(); console.log('so dong khop', await page.locator('tr', { hasText: SO }).count());
      await row.scrollIntoViewIfNeeded(); await shot(page, '40-danh-sach');
      await row.locator('button').last().click(); await page.waitForTimeout(1500); await shot(page, '41-menu-ba-cham');
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.getByText('Tải file', { exact: true }).locator('visible=true').first().click()]);
      const name = dl.suggestedFilename(); const out = path.join(DIR, `${TAG}-${name}`); await dl.saveAs(out);
      console.log('TAI VE', JSON.stringify(name), fs.statSync(out).size, 'SHA256', crypto.createHash('sha256').update(fs.readFileSync(out)).digest('hex'));
      await page.waitForTimeout(1500); await shot(page, '42-sau-tai');
    }
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
