'use strict';
/* PM-2062 lần 3 — admin_dtnn (QTK CC-HN): NHVK của PNK/ZZT1968-01/2026/CC-HN, thêm 1 thiết bị serial E2E-261214-SN-2062-1, bấm Lưu.
 * argv[2] = 'probe' ⇒ chặn MỌI ghi (chỉ để biết endpoint Lưu); 'write' ⇒ chỉ mở đúng argv[3] (METHOD:regex pathname). */
const fs = require('fs'); const path = require('path');
const { open, WEB } = require('./lead-pwh-write.js');
const MODE = process.argv[2] || 'probe';
const OUT = path.resolve(__dirname, '..', 'PM-2062', 'lan-3', MODE);
fs.mkdirSync(OUT, { recursive: true });
const PNK = 'PNK/ZZT1968-01/2026/CC-HN';
const SERIAL = 'E2E-261214-SN-2062-1';
const allowWrites = [];
if (MODE === 'write') {
  const [m, re] = (process.argv[3] || '').split(':');
  if (!m || !re) throw new Error('thiếu argv[3] METHOD:regex');
  allowWrites.push({ method: m, re: new RegExp(re) });
}

(async () => {
  const s = await open({ outDir: OUT, allowWrites });
  const { page } = s;
  const log = { mode: MODE, allowWrites: allowWrites.map((a) => a.method + ' ' + a.re), steps: [] };
  // Chặn CHẶT (đăng ký sau ⇒ chạy trước route của helper): mọi non-GET không thuộc danh sách đọc và không nằm trong allowWrites
  const READ_POST = /(field-options\/batch|grid-rows|\/search|render|preview|export|template|download|protocol\/openid-connect)/i;
  const strictBlocked = [];
  await s.context.route('**/*', (r) => {
    const q = r.request(); const m = q.method(); const u = q.url();
    if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return r.fallback();
    const p = u.startsWith(WEB + '/') ? new URL(u).pathname : u;
    if (allowWrites.some((a) => a.method === m && a.re.test(p))) return r.fallback();
    if (m === 'POST' && READ_POST.test(u)) return r.fallback();
    strictBlocked.push({ at: new Date().toISOString(), method: m, url: u.replace(WEB, ''), body: (q.postData() || '').slice(0, 20000) });
    return r.abort();
  });
  log.strictBlocked = strictBlocked;
  let xhr = [];
  page.on('request', (q) => { const u = q.url(); if (u.startsWith(WEB + '/') && /\/api\//.test(u) && ['xhr', 'fetch'].includes(q.resourceType())) xhr.push({ at: new Date().toISOString(), m: q.method(), u: decodeURIComponent(u.slice(WEB.length)) }); });
  const tree = () => page.locator('cdtnn-process-tree-panel');
  async function shot(name) {
    await page.screenshot({ path: path.join(OUT, name + '.png'), fullPage: true });
    fs.writeFileSync(path.join(OUT, name + '.txt'), await page.locator('body').innerText(), 'utf8');
  }
  try {
    await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/11530?docCode=QDNH&mode=view&goods=VT&method=NHAP_DTHAU&treeRoot=3937', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(12000);
    await tree().getByText('Nhập hàng vào kho', { exact: true }).first().click();
    await page.waitForTimeout(10000);
    await page.locator('tr', { hasText: PNK }).first().click();
    await page.waitForTimeout(10000);
    await page.locator('button:visible', { hasText: 'Thêm thiết bị' }).first().click();
    await page.waitForTimeout(2500);
    await shot('1-sau-them-thiet-bi');
    // ô nhập trong lưới serial: liệt kê để biết ô Serial thiết bị
    const gridInputs = await page.locator('table input:visible').evaluateAll((els) => els.map((e, i) => ({ i, type: e.type, ph: e.placeholder, name: e.name || e.id || e.getAttribute('formcontrolname') || '', v: e.value, cls: e.className.slice(0, 80) })));
    log.gridInputs = gridInputs;
    const serialInput = page.locator('table input[type=text]:visible, table input:not([type]):visible').first();
    await serialInput.click();
    await serialInput.fill(SERIAL);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(1500);
    await shot('2-da-nhap-serial');
    xhr = [];
    log.saveClickAt = new Date().toISOString();
    await page.locator('button:visible', { hasText: /^\s*Lưu\s*$/ }).first().click();
    await page.waitForTimeout(8000);
    // xác nhận nếu có hộp thoại
    const confirm = page.locator('.p-dialog:visible button, [role=dialog] button').filter({ hasText: /Đồng ý|Xác nhận|Lưu|Có/ });
    if (await confirm.count()) { log.confirmDialog = await page.locator('.p-dialog:visible, [role=dialog]').first().innerText(); await confirm.first().click(); await page.waitForTimeout(8000); }
    log.xhrAfterSave = xhr;
    log.toasts = await page.locator('.p-toast-message, .p-toast-detail, .p-toast-summary').allInnerTexts();
    log.urlAfter = decodeURIComponent(page.url());
    await shot('3-sau-luu');
    log.inputsAfter = await page.locator('input:visible').evaluateAll((els) => els.map((e) => ({ name: e.name || e.getAttribute('formcontrolname') || '', v: e.value })).filter((x) => x.v).slice(0, 40));
  } catch (e) { log.error = e.message; await shot('loi').catch(() => {}); }
  finally {
    log.blocked = s.blocked; log.allowed = s.allowed.map((a) => ({ at: a.at, method: a.method, url: a.url }));
    fs.writeFileSync(path.join(OUT, 'log.json'), JSON.stringify(log, null, 2), 'utf8');
    console.log(JSON.stringify({ strictBlocked: strictBlocked.map((b) => b.method + ' ' + b.url), blocked: s.blocked, allowed: log.allowed, toasts: log.toasts, url: log.urlAfter, err: log.error, gridInputs: log.gridInputs }, null, 1));
    await s.close();
  }
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
