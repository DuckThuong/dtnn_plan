'use strict';
/* T-253 bước 9: luong_chicuc3 lập QĐ giao NV nhập hàng cho các điểm kho ở /document-management (căn cứ 396/QĐ-CDTNN).
 * node kv3-s9-qdgnv-cc.js probe ⇒ dò form (chọn VT, Nhập khác, căn cứ 396), dump; không bấm lưu.
 * node kv3-s9-qdgnv-cc.js dry   ⇒ điền đủ + bấm Lưu và gửi duyệt, request ghi bị chặn & log body.
 * node kv3-s9-qdgnv-cc.js write ⇒ cho create. */
const fs = require('fs'); const path = require('path');
const { run } = require('./kv3-lib.js');
const ui = require('./kv3-ui.js');
const MODE = process.argv[2] || 'probe';
const TY = 'E2E-261214 PM-2064 QĐ giao NV nhập VT cho điểm kho (căn cứ 396/QĐ-CDTNN) — dữ liệu kiểm thử, xóa sau test';

async function tables(page) {
  return page.evaluate(() => [...document.querySelectorAll('table')].map((x) => x.innerText.slice(0, 2500)).join('\n=====\n'));
}

async function cellPick(page, h, col, optRe) {
  const tag = 'c' + col;
  const pre = await page.evaluate(({ col, tag }) => {
    const t = [...document.querySelectorAll('table')].find((x) => /Tên điểm kho/.test(x.innerText));
    const td = t.querySelector('tbody tr').querySelectorAll('td')[col];
    const el = td.querySelector('p-select, .p-select');
    if (!el) return td.innerText.trim();
    el.setAttribute('data-kv3', tag); return null;
  }, { col, tag });
  if (pre !== null) return { ok: true, fixed: pre };
  await page.locator('[data-kv3="' + tag + '"]').click({ timeout: 8000 });
  await h.wait(1500);
  const opts = await ui.optionTexts(page);
  const o = page.locator('.p-select-overlay li, [role=option]').filter({ hasText: new RegExp(optRe) }).first();
  if (!(await o.count())) { await page.keyboard.press('Escape'); return { ok: false, opts: opts.slice(0, 40) }; }
  const chosen = (await o.innerText()).trim();
  await o.click(); await h.wait(1500);
  return { ok: true, chosen, opts: opts.slice(0, 40) };
}

run({
  step: 's9-qdgnv-cc-' + MODE, userKey: 'DEV_ACC_LUONG_CHICUC3_USER', passKey: 'DEV_ACC_LUONG_CHICUC3_PASSWORD',
  allow: MODE === 'write' ? ['create'] : [],
  fn: async (h) => {
    const { page, WEB } = h;
    await page.goto(WEB + '/document-management/create', { waitUntil: 'domcontentloaded' });
    await h.wait(5000);
    h.ev({ k: 'loai-hang', r: await ui.pick(page, '^Loại hàng$', '^\\s*Vật tư\\s*$') });
    h.ev({ k: 'hinh-thuc', r: await ui.pick(page, '^Hình thức$', 'Nhập khác') });
    await h.wait(2000);
    h.ev({ k: 'loai-vb', r: await ui.pick(page, '^Loại văn bản$', 'giao nhiệm vụ') });
    await h.wait(2000);
    h.ev({ k: 'can-cu', r: await ui.pick(page, '^Số văn bản căn cứ$', '396/QĐ-CDTNN', { filter: '396' }) });
    await h.wait(4000);
    await h.shot('sau-can-cu', true);
    await h.dump('sau-can-cu');
    fs.writeFileSync(path.join(h.OUT, 'tables-1.txt'), await tables(page), 'utf8');
    h.ev({ labels: await page.locator('label:visible').allInnerTexts(), buttons: await h.buttons() });
    if (MODE === 'probe') return;
    const dm = await ui.markField(page, '^Ngày ban hành$', 'ngay');
    const din = page.locator('[data-kv3="ngay"]').locator('input').first();
    await din.click(); await din.fill('14/12/2026'); await page.keyboard.press('Escape'); await h.wait(800);
    h.ev({ k: 'ngay', dm, v: await din.inputValue().catch(() => '') });
    h.ev({ k: 'trich-yeu', r: await ui.fill(page, '^Trích yếu$', TY) });
    await page.locator('button:visible').filter({ hasText: /Thêm dòng/ }).first().click();
    await h.wait(2000);
    h.ev({ k: 'diem-kho', r: await cellPick(page, h, 1, process.env.KV3_KHO || '.') });
    h.ev({ k: 'ten-hang', r: await cellPick(page, h, 2, 'Máy phát điện 30') });
    await page.evaluate(() => {
      const t = [...document.querySelectorAll('table')].find((x) => /Tên điểm kho/.test(x.innerText));
      t.querySelector('tbody tr').querySelectorAll('td')[3].querySelector('input').setAttribute('data-kv3', 'sl');
    });
    await page.locator('[data-kv3="sl"]').fill('10'); await page.keyboard.press('Tab'); await h.wait(1000);
    await h.shot('da-dien', true);
    fs.writeFileSync(path.join(h.OUT, 'tables-2.txt'), await tables(page), 'utf8');
    await page.locator('button:visible').filter({ hasText: /^\s*Lưu\s*$/ }).first().click();
    await h.wait(4000);
    h.ev({ k: 'sau-luu', url: page.url(), toasts: await h.toasts(), dlg: (await page.locator('.p-dialog:visible').allInnerTexts().catch(() => [])).map((x) => x.slice(0, 1000)) });
    await h.shot('sau-luu', true);
  },
});
