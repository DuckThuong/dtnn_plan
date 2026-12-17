'use strict';
/* PM-2059 lần 2: NHVK 29556 (nhánh 22205:6, CC-HN), PNK Dự thảo hàng Máy phát điện 30kVA (có 6 bộ phận/phụ kiện), chọn kiểu 3,
 * Nhập từ Excel (KHÔNG Lưu). Chỉ grid-import / grid-rows (đọc) đi qua — lead-pwh chặn mọi request ghi khác.
 * node imp2059.js <file.xlsx> [tag] */
const fs = require('fs'); const path = require('path');
const pwh = require('./lead-pwh.js');
const OUT = path.resolve(__dirname, '..', 'PM-2059', 'lan-2');
fs.mkdirSync(OUT, { recursive: true });
const f = process.argv[2];
const tag = process.argv[3] || path.basename(f, '.xlsx');
const NHVK = process.env.NHVK || '29556';
const PNK = process.env.PNK || 'PNK/2153/2026/CC-HN';

async function serialTables(page) {
  return page.evaluate(() => {
    const b = document.body.innerText; const i = b.search(/QUẢN LÝ SERIAL/i);
    const inputs = [...document.querySelectorAll('input[type=text], input:not([type])')].map((e) => e.value).filter((v) => v !== '');
    return { text: i < 0 ? null : b.slice(i, i + 1500).replace(/\n+/g, ' ¦ '), inputValues: inputs };
  });
}
async function serialTablesOld(page) {
  return page.evaluate(() => [...document.querySelectorAll('table')]
    .filter((t) => /Serial thiết bị|Mã bộ phận|Serial bộ phận/.test(t.innerText || '') && !/Số PNK/.test(t.innerText || ''))
    .map((t) => [...t.querySelectorAll('tr')].map((tr) => [...tr.querySelectorAll('th,td')].map((c) => {
      const inp = c.querySelector('input'); return ((c.innerText || '').trim() + (inp ? ' {input=' + inp.value + '}' : '')).replace(/\s+/g, ' ');
    }).join(' | '))));
}

(async () => {
  const s = await pwh.open({ outDir: OUT });
  const { page } = s;
  const cur = { file: path.basename(f), nhvk: NHVK, pnk: PNK, api: [], importResponses: [] };
  page.on('response', async (res) => {
    const u = res.url();
    if (/grid-import|grid-rows/.test(u)) {
      const item = { method: res.request().method(), url: u, status: res.status() };
      try { item.body = (await res.text()).slice(0, 2500); } catch (e) {}
      (/grid-import/.test(u) ? cur.importResponses : cur.api).push(item);
    }
  });
  try {
    const row = page.locator('tr', { hasText: PNK }).first();
    cur.lanMo = 0;
    for (;;) { // mở bản ghi NHVK lúc ra danh sách phiếu, lúc ra thẳng bản ghi đã lưu ⇒ mở lại tới khi có danh sách
      cur.lanMo++;
      await page.goto(`${pwh.WEB}/document-dynamic/menu/NHAP_HANG_QT/${NHVK}?docCode=NHVK&mode=view&goods=VT&method=NHAP_DTHAU`, { waitUntil: 'domcontentloaded' });
      try { await row.waitFor({ timeout: 25000 }); break; } catch (e) { if (cur.lanMo >= 5) throw e; }
    }
    await page.waitForTimeout(3000);
    cur.row = (await row.innerText()).replace(/\s+/g, ' ');
    await row.click(); await page.waitForTimeout(7000);
    cur.radiosTruoc = await page.locator('input[type=radio]').evaluateAll((els) => els.map((e) => ({ v: e.value, checked: e.checked, dis: e.disabled })));
    const k3 = page.locator('text=/Quản lý serial theo thiết bị và bộ phận/').first();
    await k3.click(); await page.waitForTimeout(1500);
    const dlg = page.locator('.p-dialog:visible, .p-confirm-dialog:visible');
    if (await dlg.count()) { cur.dialogKhiDoiKieu = (await dlg.first().innerText()).replace(/\s+/g, ' '); }
    await page.waitForTimeout(5000);
    cur.radiosSau = await page.locator('input[type=radio]').evaluateAll((els) => els.map((e) => ({ v: e.value, checked: e.checked, dis: e.disabled })));
    cur.bangTruocNhap = await serialTables(page);
    await page.locator('text=/QUẢN LÝ SERIAL/i').first().scrollIntoViewIfNeeded().catch(() => {});
    await page.screenshot({ path: path.join(OUT, tag + '-1-truoc-nhap.png') });
    const btn = page.locator('button:visible', { hasText: 'Nhập từ Excel' }).first();
    cur.importBtnEnabled = await btn.isEnabled();
    if (process.env.PRE_FILE) { // nạp trước một tệp hợp lệ để lưới CÓ dữ liệu, rồi mới nhập tệp trùng
      const [fc0] = await Promise.all([page.waitForEvent('filechooser', { timeout: 20000 }), btn.click()]);
      await fc0.setFiles(process.env.PRE_FILE);
      await page.waitForTimeout(8000);
      cur.toastsPre = [...new Set(await page.locator('.p-toast-message').allInnerTexts())].map((t) => t.replace(/\s+/g, ' '));
      cur.bangSauTepHopLe = await serialTables(page);
      await page.locator('text=/QUẢN LÝ SERIAL/i').first().scrollIntoViewIfNeeded().catch(() => {});
      await page.screenshot({ path: path.join(OUT, tag + '-1b-sau-tep-hop-le.png') });
      for (const x of await page.locator('.p-toast-message .p-toast-icon-close, .p-toast-close-button').all()) { await x.click().catch(() => {}); }
      await page.waitForTimeout(1500);
    }
    const [fc] = await Promise.all([page.waitForEvent('filechooser', { timeout: 20000 }), btn.click()]);
    await fc.setFiles(f);
    await page.waitForTimeout(3000);
    cur.toasts = [...new Set(await page.locator('.p-toast-message').allInnerTexts())].map((t) => t.replace(/\s+/g, ' '));
    await page.screenshot({ path: path.join(OUT, tag + '-2-toast.png') });
    await page.waitForTimeout(4000);
    cur.bangSauNhap = await serialTables(page);
    await page.locator('text=/QUẢN LÝ SERIAL/i').first().scrollIntoViewIfNeeded().catch(() => {});
    await page.screenshot({ path: path.join(OUT, tag + '-3-sau-nhap.png') });
  } catch (e) {
    cur.error = e.message; cur.url = page.url();
    await page.screenshot({ path: path.join(OUT, tag + '-loi.png') }).catch(() => {});
  } finally {
    cur.blocked = s.blocked;
    fs.writeFileSync(path.join(OUT, tag + '.json'), JSON.stringify(cur, null, 2));
    console.log(JSON.stringify(cur, null, 1));
    await s.close();
  }
})();
