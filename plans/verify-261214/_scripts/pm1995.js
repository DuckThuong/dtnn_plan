'use strict';
// PM-1995: form Sửa (bản Dự thảo) + form Tạo mới BBXNKL — đổi Bên A Họ tên, đọc Bên A Chức vụ. KHÔNG LƯU (mọi ghi bị chặn).
const path = require('path');
const fs = require('fs');
const { open, WEB } = require('./pw');
const OUT = 'C:/Users/thuongtd6/Desktop/FPT/DTNN/plans/verify-261214/PM-1995';

const grp = (page, label) => page.locator('div.cmm-form-group').filter({ has: page.locator('label', { hasText: new RegExp('^\\s*' + label + '\\s*\\*?\\s*$') }) }).first();
const read = async (page, l) => (await grp(page, l).count()) ? grp(page, l).evaluate((e) => e.innerText.replace(/\s+/g, ' ').trim()) : '(không có ô)';

async function options(page, label) {
  const g = grp(page, label); await g.scrollIntoViewIfNeeded();
  await g.locator('.p-select, [role=combobox]').first().click(); await page.waitForTimeout(1500);
  const list = await page.locator('[role=option]').allInnerTexts();
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  return list.map((t) => t.replace(/\s+/g, ' ').trim());
}
async function pick(page, label, optText) {
  const g = grp(page, label); await g.scrollIntoViewIfNeeded();
  await g.locator('.p-select, [role=combobox]').first().click(); await page.waitForTimeout(1200);
  const o = page.locator('[role=option]').filter({ hasText: optText }).first();
  if (!(await o.count())) { await page.keyboard.press('Escape'); return false; }
  await o.click(); await page.waitForTimeout(3500);
  return true;
}

async function flow(s, tag, url, prep) {
  const { page } = s;
  const res = { tag, url, steps: [] };
  await page.goto(WEB + url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(12000);
  if (prep) await prep(page);
  const snap = async (step) => {
    const r = { step, hoTen: await read(page, 'Bên A — Họ tên'), chucVu: await read(page, 'Bên A — Chức vụ') };
    res.steps.push(r); console.log(tag, JSON.stringify(r));
    if (await grp(page, 'Bên A — Họ tên').count()) await grp(page, 'Bên A — Họ tên').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, `ui-${tag}-${res.steps.length}-${step}.png`) });
  };
  await snap('mo-form');
  res.options = await options(page, 'Bên A — Họ tên').catch((e) => ['LỖI ' + e.message]);
  console.log(tag, 'options', JSON.stringify(res.options));
  for (const name of ['T175 Chi cục trưởng', 'T123 Duyệt', 'T175 Chi cục trưởng', 'T123 Duyệt']) {
    const ok = await pick(page, 'Bên A — Họ tên', name);
    await snap('chon-' + (ok ? name.replace(/\s+/g, '_') : 'KHONG-CO-' + name.replace(/\s+/g, '_')));
  }
  return res;
}

(async () => {
  const s = await open({ outDir: OUT });
  const writes = [];
  s.page.on('request', (q) => { if (['POST', 'PUT', 'PATCH'].includes(q.method()) && /business-minutes/.test(q.url()) && !/field-options|search|render/.test(q.url())) writes.push({ m: q.method(), u: q.url().replace(WEB, ''), body: (q.postData() || '').slice(0, 20000) }); });
  const all = [];
  try {
    all.push(await flow(s, 'sua-14093', '/document-dynamic/menu/NHAP_HANG_QT/14093?docCode=BBXNKL&mode=edit'));
    // Thử bấm Lưu: request ghi BỊ CHẶN (route abort) — chỉ để xem FE gửi Chức vụ gì, DEV không đổi.
    const btn = s.page.locator('button', { hasText: /^\s*Lưu\s*$/ }).first();
    if (await btn.count()) { await btn.click(); await s.page.waitForTimeout(4000); await s.page.screenshot({ path: path.join(OUT, 'ui-sua-14093-bam-luu-bi-chan.png') }); }
    all.push(await flow(s, 'tao-moi-LT-DTHAU', '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=BBXNKL&treeNode=chi-cuc-1-sp_BBXNKL&goods=LT&method=NHAP_DTHAU&treeRoot=22040', async (page) => {
      for (const lb of ['Số QĐ giao NV nhập hàng', 'Số hợp đồng dịch vụ']) {
        const gg = grp(page, lb);
        if (!(await gg.count())) continue;
        await gg.scrollIntoViewIfNeeded();
        await gg.locator('.p-select, [role=combobox]').first().click(); await page.waitForTimeout(2000);
        const opts = await page.locator('[role=option]').allInnerTexts();
        console.log(lb, 'options:', opts.length, JSON.stringify(opts.slice(0, 5)));
        const pref = page.locator('[role=option]').filter({ hasText: /CC-HN|HĐDV|HD-DV/ }).first();
        const o = (await pref.count()) ? pref : page.locator('[role=option]').filter({ hasNotText: /Không có dữ liệu/ }).first();
        if (lb.startsWith('Số QĐ')) console.log('QĐ CC-HN:', JSON.stringify(opts.filter((t) => /CC-HN/.test(t))));
        if (await o.count()) { await o.click(); await page.waitForTimeout(5000); } else { await page.keyboard.press('Escape'); }
        console.log(lb, '=>', await read(page, lb));
      }
      const g = grp(page, 'Đơn vị/vị trí lưu kho');
      if (await g.count()) {
        await g.scrollIntoViewIfNeeded();
        await g.locator('.p-treeselect, p-treeselect, .p-select, .cmm-tree-select').first().click({ timeout: 8000 }).catch(() => g.click());
        await page.waitForTimeout(2500);
        for (let i = 0; i < 4; i++) {
          const tog = page.locator('.p-tree-node-toggle-button:visible, .p-tree-toggler:visible, button[data-pc-section=nodetogglebutton]:visible');
          const n = await tog.count();
          for (let k = 0; k < n; k++) { await tog.nth(k).click().catch(() => {}); await page.waitForTimeout(400); }
          if (!n) break;
        }
        const labels = await page.locator('.p-tree-node-label:visible, .p-treenode-label:visible').allInnerTexts();
        fs.writeFileSync(path.join(OUT, 'tao-moi-cay-kho.json'), JSON.stringify(labels, null, 2));
        await page.screenshot({ path: path.join(OUT, 'ui-tao-moi-0-cay-kho.png') });
        const leaf = page.locator('.p-tree-node-label:visible, .p-treenode-label:visible').last();
        if (await leaf.count()) { await leaf.click(); await page.waitForTimeout(4000); } else { await page.keyboard.press('Escape'); }
        console.log('kho:', await read(page, 'Đơn vị/vị trí lưu kho'), '| Bên A đơn vị:', await read(page, 'Bên A — Đơn vị'));
      }
    }));
  } finally {
    const slim = writes.map((w) => {
      let pos = null; let name = null;
      try { const j = JSON.parse(w.body); const a = j.attrs || (j.data && j.data.attrs) || {}; pos = a.PARTY_A_REP_POSITION; name = a.PARTY_A_REP_NAME; } catch (_) { /* */ }
      return { m: w.m, u: w.u, PARTY_A_REP_NAME: name, PARTY_A_REP_POSITION: pos };
    });
    fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ flows: all, writeAttempts: slim }, null, 2));
    console.log('writeAttempts', JSON.stringify(slim));
    await s.close();
  }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
