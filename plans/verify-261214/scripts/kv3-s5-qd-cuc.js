'use strict';
/* T-253 bước 5: giamsat_luong lập QĐ nhập hàng cấp Cục — Vật tư, Nhập khác, 1 dòng CC-KV3, hàng 28, SL 10, trích yếu E2E-261214.
 * Chạy: node kv3-s5-qd-cuc.js dry   ⇒ không cho ghi (bấm Lưu và gửi duyệt, request bị chặn + log body)
 *       node kv3-s5-qd-cuc.js write ⇒ chỉ cho create / save-and-submit / submit. */
const { run } = require('./kv3-lib.js');
const ui = require('./kv3-ui.js');
const MODE = process.argv[2] || 'dry';
const TY = 'E2E-261214 PM-2064 QĐ nhập VT Nhập khác cho CC-KV3 (1 PNK, test node Nhập hàng vào kho) — dữ liệu kiểm thử, xóa sau test';

async function cellPick(page, h, col, optRe, filter) {
  const tag = 'c' + col;
  await page.evaluate(({ col, tag }) => {
    const t = [...document.querySelectorAll('table')].find((x) => /Chi cục/.test(x.innerText) && /Tên hàng/.test(x.innerText));
    const td = t.querySelector('tbody tr').querySelectorAll('td')[col];
    const el = td.querySelector('p-select, .p-select, p-dropdown, input');
    el.setAttribute('data-kv3', tag);
  }, { col, tag });
  const el = page.locator('[data-kv3="' + tag + '"]');
  await el.click({ timeout: 8000 });
  await h.wait(1500);
  if (filter) {
    const fi = page.locator('.p-select-overlay input, .p-select-filter').first();
    if (await fi.count()) { await fi.fill(filter); await h.wait(2000); }
  }
  const opts = await ui.optionTexts(page);
  const o = page.locator('.p-select-overlay li, [role=option]').filter({ hasText: new RegExp(optRe) }).first();
  if (!(await o.count())) { await page.keyboard.press('Escape'); return { ok: false, opts: opts.slice(0, 40) }; }
  await o.click(); await h.wait(1500);
  return { ok: true, n: opts.length };
}

run({
  step: 's5-qd-cuc-' + MODE, userKey: 'DEV_ACC_GIAMSAT_LUONG_USER', passKey: 'DEV_ACC_GIAMSAT_LUONG_PASSWORD',
  allow: MODE === 'write' ? ['create', 'saveSubmit', 'submit', 'submitPut'] : [],
  fn: async (h) => {
    const { page, WEB } = h;
    await page.goto(WEB + '/document-management/create', { waitUntil: 'domcontentloaded' });
    await h.wait(5000);
    h.ev({ k: 'loai-hang', r: await ui.pick(page, '^Loại hàng$', '^\\s*Vật tư\\s*$') });
    h.ev({ k: 'hinh-thuc', r: await ui.pick(page, '^Hình thức$', 'Nhập khác') });
    await h.wait(2000);
    // Ngày ban hành
    const dm = await ui.markField(page, '^Ngày ban hành$', 'ngay');
    const din = page.locator('[data-kv3="ngay"]').locator('input').first();
    const dinput = (await din.count()) ? din : page.locator('[data-kv3="ngay"]');
    await dinput.click(); await dinput.fill('14/12/2026'); await page.keyboard.press('Escape'); await h.wait(800);
    h.ev({ k: 'ngay', dm, v: await dinput.inputValue().catch(() => '') });
    h.ev({ k: 'trich-yeu', r: await ui.fill(page, '^Trích yếu$', TY) });
    h.ev({ k: 'ly-do', r: await ui.fill(page, '^Lý do nhập$', 'E2E-261214 kiểm thử PM-2064') });
    await page.locator('button:visible').filter({ hasText: /Thêm dòng/ }).first().click();
    await h.wait(2000);
    h.ev({ k: 'chi-cuc', r: await cellPick(page, h, 1, 'khu vực III\\b|KV3|KV ?III', null) });
    h.ev({ k: 'ten-hang', r: await cellPick(page, h, 2, 'Máy phát điện 30', 'Máy phát điện') });
    // Số lượng
    await page.evaluate(() => {
      const t = [...document.querySelectorAll('table')].find((x) => /Chi cục/.test(x.innerText) && /Tên hàng/.test(x.innerText));
      t.querySelector('tbody tr').querySelectorAll('td')[3].querySelector('input').setAttribute('data-kv3', 'sl');
    });
    await page.locator('[data-kv3="sl"]').fill('10'); await page.keyboard.press('Tab'); await h.wait(1000);
    await h.shot('da-dien', true);
    await h.dump('da-dien');
    const btn = page.locator('button:visible').filter({ hasText: /Lưu và gửi duyệt/ }).first();
    await btn.click(); await h.wait(3000);
    await h.shot('sau-bam-gui');
    const dlg = await page.locator('.p-dialog:visible, .p-confirmdialog:visible').allInnerTexts().catch(() => []);
    h.ev({ k: 'sau-bam', toasts: await h.toasts(), dlg: dlg.map((x) => x.slice(0, 1500)) });
    if (dlg.length) {
      const ok = page.locator('.p-dialog:visible button, .p-confirmdialog:visible button').filter({ hasText: /Đồng ý|Xác nhận|Gửi|Có|OK/i }).last();
      if (await ok.count()) { await ok.click(); await h.wait(5000); }
      await h.shot('sau-xac-nhan');
      h.ev({ k: 'sau-xac-nhan', url: page.url(), toasts: await h.toasts(), dlg: (await page.locator('.p-dialog:visible').allInnerTexts().catch(() => [])).map((x) => x.slice(0, 800)) });
    }
    await h.wait(3000);
    h.ev({ k: 'cuoi', url: page.url(), toasts: await h.toasts() });
  },
});
