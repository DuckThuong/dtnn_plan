'use strict';
// node e2e-flow.js <step> [args]  — một lần đăng nhập, gọi BE LOCAL (BE_PORT, mặc định 8114), header màn Quản lý văn bản.
// Bước:
//   create <bodyFile> <outFile>                     POST /business-minutes/create
//   attach-approve <id> <extNo> <outPrefix>         POST /documents/upload (1 tệp PDF nhỏ) + PUT /{id}/submit EXTERNAL + GET /{id}
//   get <id> <outFile>                               GET /business-minutes/{id}
// Tài khoản: ACC (tiền tố biến trong bi-mat.env của phòng). Không in/ghi token, mật khẩu.
const fs = require('fs');
const path = require('path');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WEB = 'http://10.15.24.72:8095';
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const BASE = 'http://localhost:' + (process.env.BE_PORT || '8114') + '/api';

function env(name) {
  const line = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(name + '='));
  if (!line) throw new Error('thiếu ' + name);
  return line.slice(name.length + 1).trim();
}

async function token(acc) {
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  try {
    const page = await browser.newPage();
    let captured = null;
    page.on('request', (req) => {
      const h = req.headers().authorization;
      if (!captured && h && /^Bearer eyJ/.test(h) && req.url().startsWith(WEB)) captured = h.slice(7);
    });
    await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2500);
    if (!(await page.locator('input[name=username], #username').count())) {
      const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
      if (await btn.count()) { await btn.click(); await page.waitForTimeout(2500); }
    }
    await page.locator('input[name=username], #username').first().fill(env(acc + '_USER'));
    await page.locator('input[name=password], #password').first().fill(env(acc + '_PASSWORD'));
    await Promise.all([
      page.waitForURL((u) => u.toString().startsWith(WEB), { timeout: 30000 }),
      page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
    ]);
    for (let i = 0; i < 20 && !captured; i++) await page.waitForTimeout(500);
    if (!captured) throw new Error('không bắt được token');
    return captured;
  } finally {
    await browser.close();
  }
}

async function call(t, method, p, body, out, acc) {
  const headers = { Authorization: 'Bearer ' + t, 'X-Doc-Screen': 'DOCUMENT_MANAGEMENT' };
  if (!(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const r = await fetch(BASE + p, { method, headers, body });
  const text = await r.text();
  if (out) fs.writeFileSync(out, JSON.stringify({ at: new Date().toISOString(), account: acc, method, url: BASE + p, status: r.status, body: text }, null, 2), 'utf8');
  console.log(method + ' ' + p + ' -> HTTP ' + r.status);
  console.log(text.slice(0, 1200));
  let json = null;
  try { json = JSON.parse(text); } catch (e) { /* không phải JSON */ }
  return { status: r.status, json };
}

const PDF = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n'
  + '3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n';

(async () => {
  const [step, a1, a2, a3] = process.argv.slice(2);
  const acc = process.env.ACC || 'DEV_ACC_LUONG_CHICUC2';
  const t = await token(acc);
  if (step === 'create') {
    await call(t, 'POST', '/business-minutes/create', fs.readFileSync(a1, 'utf8'), a2, acc);
  } else if (step === 'get') {
    await call(t, 'GET', '/business-minutes/' + a1, undefined, a2, acc);
  } else if (step === 'attach-approve') {
    const fd = new FormData();
    fd.append('document', new Blob([JSON.stringify({ documentName: 'E2E-261214 T-282 ban ky ' + a2, documentNo: a2, status: 1 })],
      { type: 'application/json' }));
    const pdf = process.env.PDF_FILE ? fs.readFileSync(process.env.PDF_FILE) : PDF;
    fd.append('files', new Blob([pdf], { type: 'application/pdf' }), 'E2E-261214-T282.pdf');
    const up = await call(t, 'POST', '/documents/upload', fd, a3 + '-upload.json', acc);
    const d = up.json && up.json.data;
    const docId = d && (d.documentId || d.id);
    if (!docId) throw new Error('không lấy được documentId');
    const today = new Date().toISOString().slice(0, 10);
    await call(t, 'PUT', '/business-minutes/' + a1 + '/submit',
      JSON.stringify({ signSubmitMode: 'EXTERNAL', extApprovalNo: a2, extApprovalDate: today, documentIds: [docId] }),
      a3 + '-submit.json', acc);
    await call(t, 'GET', '/business-minutes/' + a1, undefined, a3 + '-get.json', acc);
  } else {
    throw new Error('bước lạ: ' + step);
  }
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
