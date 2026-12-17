// Gửi trình (QLVB giả DEV) → xem ngay khi Chờ duyệt → đợi Đã duyệt → xem lại. Cùng lệnh render mà popup dùng + popup thật.
const fs = require('fs');
module.exports = async ({ page, log, BASE, api }) => {
  const out = __dirname + '/out', id = process.env.ID;
  const st = async () => { const r = await api('GET', `/config-engine/api/business-minutes/${id}`); const x = r.body && r.body.data || {}; return { http: r.status, s: x.approvalStatus, mode: x.signSubmitMode, ext: x.extApprovalNo, no: x.docNo }; };
  const view = async (tag) => {
    await page.goto(`${BASE}/document-management/${id}`);
    const b = page.getByRole('button', { name: /Xem văn bản/ }).first(); await b.waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
    const before = await st();
    const rp = page.waitForResponse((r) => new RegExp(`/${id}/render`).test(r.url()), { timeout: 60000 }).catch(() => null);
    await b.click(); const r = await rp; const after = await st();
    log('VIEW', tag, 'truoc', JSON.stringify(before), 'sau', JSON.stringify(after), r && r.status(), r && r.url().replace(BASE, ''));
    if (r) fs.writeFileSync(`${out}/${tag}.pdf`, await r.body());
    await page.waitForTimeout(3000);
    log('BTN', tag, JSON.stringify(await page.locator('[role=dialog] button').evaluateAll((a) => a.map((x) => (x.innerText || '').trim()).filter(Boolean))));
    await page.screenshot({ path: `${out}/${tag}.png` });
  };
  await page.waitForTimeout(3000); await page.goto(`${BASE}/document-management/${id}`);
  await page.getByRole('button', { name: /Xem văn bản/ }).first().waitFor({ timeout: 120000 }); await page.waitForTimeout(4000);
  log('TRUOC GUI', JSON.stringify(await st()));
  await page.locator('button').filter({ hasText: /Gửi trình|Gửi duyệt/ }).first().click(); await page.waitForTimeout(4000);
  const sp = page.waitForResponse((r) => new RegExp(`/${id}/submit$`).test(r.url().split('?')[0]), { timeout: 60000 }).catch(() => null);
  await page.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }).last().click(); await page.waitForTimeout(4000);
  const dlg = page.locator('[role=dialog]').filter({ hasText: /Chọn người nhận/ }).last();
  for (let k = 0; k < 4; k++) {
    if (await dlg.locator('button').filter({ hasText: /Xác nhận/ }).isEnabled()) break;
    await dlg.locator('.p-select').nth(k * 2).click(); await page.waitForTimeout(1200);
    const os = (await page.locator('[role=option]').allTextContents()).map((x) => x.trim()); log('NGUOI NHAN buoc', k + 1, os.length);
    const o = page.locator('[role=option]').filter({ hasText: /bm26_test\d+_duyet2/ }).first();
    if (!(await o.count())) { log('khong co tai khoan thu nghiem', JSON.stringify(os.slice(0, 5))); return; }
    log('CHON', (await o.innerText()).trim()); await o.click(); await page.waitForTimeout(2500);
    if (!(await dlg.locator('button').filter({ hasText: /Xác nhận/ }).isEnabled())) {
      await dlg.locator('.p-select').nth(k * 2 + 1).click().catch(() => null); await page.waitForTimeout(1000);
      const a = page.locator('[role=option]'); if (await a.count()) { log('HANH DONG', JSON.stringify(await a.allTextContents())); await a.last().click(); await page.waitForTimeout(2500); }
    }
  }
  await page.screenshot({ path: out + '/d54-c3-nguoi-nhan.png' });
  await dlg.locator('button').filter({ hasText: /Xác nhận/ }).click(); const s = await sp;
  if (!s) { await page.waitForTimeout(3000); await page.screenshot({ path: out + '/d54-c2-sau-xac-nhan.png' }); for (const t of await page.locator('[role=dialog],.p-toast-message').allInnerTexts()) log('DIALOG', t.replace(/\s+/g, ' ').slice(0, 900)); log('KHONG co submit'); return; }
  log('SUBMIT', s.status(), (await s.text()).slice(0, 400)); const t0 = Date.now();
  await view('d54-d-choduyet');
  for (let i = 0; i < 40; i++) { const x = await st(); if (x.s !== 'ChoDuyet') { log('DOI TRANG THAI sau', Math.round((Date.now() - t0) / 1000), 's', JSON.stringify(x)); break; } await page.waitForTimeout(3000); }
  await view('d54-e-daduyet');
};
