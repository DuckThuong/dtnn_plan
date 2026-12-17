'use strict';
/* T-311 E2E local: FE :4400 (mã nhánh thuongtd6/feat/update-qlnh, proxy mặc định → BE DEV). CHỈ ĐỌC — chặn mọi request ghi.
 * Không in/ghi mật khẩu, token. Kết quả: ../T-311/e2e-*.png + e2e-result.json.
 * Dùng: node t311-e2e.js [PREFIX]   (mặc định DTNN_ADMIN) */
const fs = require('fs');
const path = require('path');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WEB = 'http://localhost:4400';
const OUT = path.resolve(__dirname, '..', 'T-311');
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const DRAFT_ID = process.env.T311_DRAFT_ID || '38135';   // QĐ xuất Dự thảo (399/QĐ-CDTNN)
const LEGACY_ID = process.env.T311_LEGACY_ID || '37563'; // QĐ xuất có chữ cũ đã chuyển sang 'Khác' ("cHI CỤC 3")

function env(name) {
  const line = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(name + '='));
  if (!line) throw new Error('thiếu ' + name);
  return line.slice(name.length + 1).trim();
}

const WRITE_RE = /(save|create|update|submit|approve|reject|delete|sign|start|finish|import|upload|cancel|preview-content)/i;
const ALLOW_RE = /(field-options|search|export|render|preview$|download|template|options)/i;

async function buttons(page) {
  return page.$$eval('button, a.p-button, [role=button]', (els) => els
    .filter((e) => e.offsetParent !== null)
    .map((e) => (e.innerText || e.getAttribute('aria-label') || e.getAttribute('title') || '').trim())
    .filter(Boolean));
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const prefix = process.argv[2] || 'DTNN_ADMIN';
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
  const page = await context.newPage();
  const blocked = [];
  const api = [];
  await context.route('**/*', (r) => {
    const q = r.request(); const m = q.method(); const u = q.url();
    if (['PUT', 'PATCH', 'DELETE'].includes(m) || (m === 'POST' && WRITE_RE.test(u) && !ALLOW_RE.test(u))) {
      blocked.push(m + ' ' + u); return r.abort();
    }
    return r.continue();
  });
  page.on('response', (res) => {
    const u = res.url();
    if (/\/api\//.test(u) && /(preview-content|render|submit-channel|draft-word|business-minutes\/\d+$)/.test(u)) {
      api.push({ method: res.request().method(), url: u.replace(WEB, ''), status: res.status() });
    }
  });
  const result = { web: WEB, user: prefix + '_USER (tên biến)', cases: {} };

  // Đăng nhập
  await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  if (!(await page.locator('input[name=username], #username').count())) {
    const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
    if (await btn.count()) { await btn.click(); await page.waitForTimeout(3000); }
  }
  await page.locator('input[name=username], #username').first().fill(env(prefix + '_USER'));
  await page.locator('input[name=password], #password').first().fill(env(prefix + '_PASSWORD'));
  await Promise.all([
    page.waitForURL((u) => u.toString().startsWith(WEB), { timeout: 60000 }),
    page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
  ]);
  await page.waitForTimeout(4000);

  // D41-a: form Sửa bản Dự thảo — ô Đơn vị tiếp nhận có ô tìm kiếm + lựa chọn 'Khác'
  await page.goto(`${WEB}/document-management/${DRAFT_ID}/edit`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(9000);
  await page.screenshot({ path: path.join(OUT, 'e2e-d41-form-du-thao.png'), fullPage: true });
  // Ô chọn đang hiện giá trị của bản ghi (Dự thảo 38135 = "Thành phố Hà Nội")
  const trigger = page.locator('p-select, .p-select, p-dropdown, .p-dropdown').filter({ hasText: process.env.T311_DRAFT_UNIT || 'Thành phố Hà Nội' }).last();
  const d41 = { labelFound: await trigger.count() > 0 };
  if (d41.labelFound) {
    d41.currentValue = (await trigger.innerText().catch(() => '')).trim();
    await trigger.click();
    await page.waitForTimeout(1500);
    const filter = page.locator('.p-select-overlay input, .p-dropdown-panel input, .p-select-filter, .p-dropdown-filter').first();
    d41.hasFilterInput = await filter.count() > 0;
    const allOpts = await page.locator('.p-select-overlay [role=option], .p-dropdown-panel [role=option], li[role=option]').allInnerTexts();
    d41.optionCount = allOpts.length;
    d41.firstOptions = allOpts.slice(0, 3).map((s) => s.trim());
    d41.lastOption = (allOpts[allOpts.length - 1] || '').trim();
    if (d41.hasFilterInput) {
      await filter.fill('khac');
      await page.waitForTimeout(1000);
      d41.filterKhacNoAccent = (await page.locator('.p-select-overlay [role=option], .p-dropdown-panel [role=option], li[role=option]').allInnerTexts()).map((s) => s.trim());
      await page.screenshot({ path: path.join(OUT, 'e2e-d41-loc-khac.png') });
      await filter.fill('nghe an');
      await page.waitForTimeout(1000);
      d41.filterNgheAn = (await page.locator('.p-select-overlay [role=option], .p-dropdown-panel [role=option], li[role=option]').allInnerTexts()).map((s) => s.trim());
      await page.screenshot({ path: path.join(OUT, 'e2e-d41-loc-nghe-an.png') });
    }
    await page.keyboard.press('Escape');
  }
  result.cases.d41Select = d41;

  // D41-b: bản ghi cũ đã chuyển — hiện 'Khác' + chữ cũ ở ô Khác
  await page.goto(`${WEB}/document-management/${LEGACY_ID}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(9000);
  await page.screenshot({ path: path.join(OUT, 'e2e-d41-ban-ghi-cu.png'), fullPage: true });
  const bodyText = await page.locator('body').innerText();
  const idx = bodyText.indexOf('Đơn vị tiếp nhận hàng DTQG');
  result.cases.d41Legacy = { snippet: idx >= 0 ? bodyText.slice(idx, idx + 160).replace(/\s+/g, ' ') : null };

  // D44: bản Dự thảo — nút trên trang Xem + popup Xem văn bản (Sửa/Xong?)
  await page.goto(`${WEB}/document-management/${DRAFT_ID}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(9000);
  const d44 = { viewButtons: await buttons(page) };
  await page.screenshot({ path: path.join(OUT, 'e2e-d44-xem-du-thao.png'), fullPage: true });
  const viewDoc = page.locator('button').filter({ hasText: /Xem văn bản|Xem trước|In/ }).first();
  d44.hasViewDocButton = await viewDoc.count() > 0;
  if (d44.hasViewDocButton) {
    await viewDoc.click();
    await page.waitForTimeout(8000);
    const dialog = page.locator('[role=dialog], .p-dialog').last();
    d44.dialogButtons = (await dialog.locator('button').allInnerTexts()).map((s) => s.trim()).filter(Boolean);
    d44.hasSuaXong = d44.dialogButtons.some((t) => /^(Sửa|Xong)$/.test(t));
    await page.screenshot({ path: path.join(OUT, 'e2e-d44-popup-xem-van-ban.png') });
    await page.keyboard.press('Escape');
  }
  // Trang Sửa bản Dự thảo: nút Tải file (Word) / Tải lên / Gửi duyệt
  await page.goto(`${WEB}/document-management/${DRAFT_ID}/edit`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(9000);
  d44.editButtons = await buttons(page);
  await page.screenshot({ path: path.join(OUT, 'e2e-d44-sua-du-thao.png'), fullPage: true });
  result.cases.d44 = d44;

  result.api = api;
  result.blockedWrites = blocked;
  fs.writeFileSync(path.join(OUT, 'e2e-result.json'), JSON.stringify(result, null, 2), 'utf8');
  console.log(JSON.stringify(result, null, 2));
  await browser.close();
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
