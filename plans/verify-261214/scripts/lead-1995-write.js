'use strict';
// PM-1995 (GHI DEV, được duyệt 14/12 09:28): Sửa BBXNKL 14093 -> chọn "Bên A — Họ tên" = argv[2] -> Lưu.
// Chỉ cho phép PUT /config-engine/api/business-minutes/update; mọi ghi khác bị chặn + ghi log.
// Dùng: node lead-1995-write.js "<Họ tên>" <tag>
const path = require('path');
const fs = require('fs');
const { open, WEB } = require('./lead-pwh-write');
const OUT = 'C:/Users/thuongtd6/Desktop/FPT/DTNN/plans/verify-261214/PM-1995/ghi-dev';
const NAME = process.argv[2];
const TAG = process.argv[3] || 'buoc';
if (!NAME) { console.error('thiếu tên'); process.exit(2); }

const grp = (page, label) => page.locator('div.cmm-form-group').filter({ has: page.locator('label', { hasText: new RegExp('^\\s*' + label + '\\s*\\*?\\s*$') }) }).first();
const read = async (page, l) => (await grp(page, l).count()) ? grp(page, l).evaluate((e) => e.innerText.replace(/\s+/g, ' ').trim()) : '(không có ô)';

(async () => {
  const s = await open({ outDir: OUT, logPrefix: TAG + '-', allowWrites: [{ method: 'PUT', re: /^\/config-engine\/api\/business-minutes\/update$/ }] });
  const { page } = s;
  const res = { tag: TAG, name: NAME, startedAt: new Date().toISOString() };
  try {
    await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/14093?docCode=BBXNKL&mode=edit', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(12000);
    const g = grp(page, 'Bên A — Họ tên');
    res.before = { hoTen: await read(page, 'Bên A — Họ tên'), chucVu: await read(page, 'Bên A — Chức vụ') };
    await g.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, `${TAG}-1-mo-form.png`) });
    await g.locator('.p-select, [role=combobox]').first().click(); await page.waitForTimeout(1500);
    const opts = (await page.locator('[role=option]').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
    const exact = page.locator('[role=option]').filter({ hasText: new RegExp('^\\s*' + NAME.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$') }).first();
    if (!(await exact.count())) {
      await page.keyboard.press('Escape');
      res.error = 'KHÔNG có lựa chọn đúng tên: ' + NAME; res.options = opts;
      throw new Error(res.error);
    }
    await exact.click(); await page.waitForTimeout(3500);
    res.afterPick = { hoTen: await read(page, 'Bên A — Họ tên'), chucVu: await read(page, 'Bên A — Chức vụ') };
    await g.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, `${TAG}-2-chon-ten.png`) });
    const btn = page.locator('button', { hasText: /^\s*Lưu\s*$/ }).first();
    const respP = page.waitForResponse((r) => r.url().includes('/config-engine/api/business-minutes/update') && r.request().method() === 'PUT', { timeout: 30000 }).catch(() => null);
    await btn.click();
    const resp = await respP;
    res.saveClickedAt = new Date().toISOString();
    if (resp) {
      res.saveStatus = resp.status();
      let body = ''; try { body = await resp.text(); } catch (_) { /* */ }
      try { const j = JSON.parse(body); res.saveMessage = j.message; const a = (j.data && (j.data.attrs || j.data.attributes)) || {}; res.saveRespAttrs = { PARTY_A_REP_NAME: a.PARTY_A_REP_NAME, PARTY_A_REP_POSITION: a.PARTY_A_REP_POSITION }; } catch (_) { res.saveBodyHead = body.slice(0, 500); }
      try { const rq = JSON.parse(resp.request().postData() || '{}'); const a = rq.attrs || (rq.data && rq.data.attrs) || {}; res.saveReqAttrs = { PARTY_A_REP_NAME: a.PARTY_A_REP_NAME, PARTY_A_REP_POSITION: a.PARTY_A_REP_POSITION }; } catch (_) { /* */ }
    } else {
      res.saveStatus = 'KHÔNG có request update (FE chặn?)';
    }
    await page.waitForTimeout(2500);
    res.toasts = (await page.locator('.p-toast-message, .p-toast-detail, .p-message').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
    await page.screenshot({ path: path.join(OUT, `${TAG}-3-sau-luu.png`) });
    // Mở lại bản xem để đọc giá trị FE hiển thị từ DB
    await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/14093?docCode=BBXNKL&mode=edit', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(12000);
    res.reopen = { hoTen: await read(page, 'Bên A — Họ tên'), chucVu: await read(page, 'Bên A — Chức vụ') };
    if (await grp(page, 'Bên A — Họ tên').count()) await grp(page, 'Bên A — Họ tên').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, `${TAG}-4-mo-lai.png`) });
  } catch (e) {
    res.error = res.error || e.message;
  } finally {
    res.blocked = s.blocked;
    res.allowedWrites = s.allowed.map((w) => ({ at: w.at, method: w.method, url: w.url }));
    fs.writeFileSync(path.join(OUT, `${TAG}-ket-qua.json`), JSON.stringify(res, null, 2), 'utf8');
    console.log(JSON.stringify(res, null, 2));
    await s.close();
  }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
