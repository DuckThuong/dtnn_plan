'use strict';
/* T-307 (D14) E2E BKCH ô Điểm kho (WAREHOUSE_ID, DOC_TYPE_FIELD_ID 32688) lọc theo hợp đồng — sau khi LEAD chạy script 15/12 13:43.
 * Đăng nhập SSO thật trên web DEV (tài khoản theo TÊN biến bi-mat.env), CHỈ ĐỌC field-options (không tạo/sửa dữ liệu).
 * Không in/ghi token, mật khẩu. Kết quả: ../T-307/e2e-<ca>.json + tóm tắt stdout.
 * Dùng: node t307-e2e.js [PREFIX]   (mặc định DTNN_ADMIN) */
const fs = require('fs');
const path = require('path');
const { env } = require('./common.js');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WEB = 'http://10.15.24.72:8095';
const API = WEB + '/config-engine/api';
const OUT = path.resolve(__dirname, '..', 'T-307');

const CASES = [
  { ca: 'ca0-chua-chon-hd', dec: '91/CV-CC-TEST', contract: null, expect: 'Đủ điểm kho của QĐ (Phúc Lý 9 + Đông Anh 10)' },
  { ca: 'ca1-hd-co-khai', dec: '91/CV-CC-TEST', contract: 'ab27v1t2_test7_HD01', expect: 'Chỉ Phúc Lý 9 (HĐ khai site 9) — mất Đông Anh 10' },
  { ca: 'ca2-hd-chua-khai', dec: '91/CV-CC-TEST', contract: 'QT2910-LT-KH/HĐMB', expect: 'Không lọc thêm — như ca0' },
  { ca: 'ca3-dcnb-chua-chon-hd', dec: '04/QĐ-CC-KV2', contract: null, expect: 'Điểm kho theo QĐ ĐCNB (100001,100016,100030)' },
  { ca: 'ca3-dcnb-hdvc', dec: '04/QĐ-CC-KV2', contract: 'QDNH315-01/HĐVC', expect: 'ĐCNB không lọc theo HĐ vận chuyển — như ca3-dcnb-chua-chon-hd' },
];

async function login(prefix) {
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const state = { token: null };
  await context.route('**/*', (r) => (['PUT', 'PATCH', 'DELETE'].includes(r.request().method()) ? r.abort() : r.continue()));
  page.on('request', (req) => {
    const h = req.headers().authorization;
    if (h && /^Bearer eyJ/.test(h) && req.url().startsWith(WEB)) state.token = h.slice(7);
  });
  await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  if (!(await page.locator('input[name=username], #username').count())) {
    const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
    if (await btn.count()) { await btn.click(); await page.waitForTimeout(2500); }
  }
  await page.locator('input[name=username], #username').first().fill(env(prefix + '_USER'));
  await page.locator('input[name=password], #password').first().fill(env(prefix + '_PASSWORD'));
  await Promise.all([
    page.waitForURL((u) => u.toString().startsWith(WEB), { timeout: 30000 }),
    page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
  ]);
  for (let i = 0; i < 30 && !state.token; i++) await page.waitForTimeout(500);
  if (!state.token) throw new Error('đăng nhập SSO ' + prefix + ': không bắt được token');
  return { browser, token: state.token };
}

async function opts(token, fieldKey, params) {
  const qs = new URLSearchParams({ code: 'BKCH', fieldKey });
  for (const [k, v] of Object.entries(params)) if (v !== null) qs.append('p.' + k, v);
  const r = await fetch(API + '/business-minutes/field-options?' + qs.toString(), { headers: { Authorization: 'Bearer ' + token } });
  const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (_) { /* */ }
  const data = json && (Array.isArray(json.data) ? json.data : json.data && (json.data.options || json.data.items));
  return { http: r.status, data: data || null, raw: data ? undefined : text.slice(0, 800) };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const prefix = process.argv[2] || 'DTNN_ADMIN';
  const s = await login(prefix);
  try {
    const decs = [...new Set(CASES.map((c) => c.dec))];
    for (const dec of decs) {
      const r = await opts(s.token, 'CONTRACT_NO', { DECISION_NO: dec });
      const list = (r.data || []).map((o) => o.value || o.VALUE);
      fs.writeFileSync(path.join(OUT, 'e2e-contract-options-' + dec.replace(/[^\w-]/g, '_') + '.json'), JSON.stringify({ dec, ...r }, null, 2), 'utf8');
      console.log('CONTRACT_NO', dec, 'http=' + r.http, JSON.stringify(list));
    }
    for (const c of CASES) {
      const r = await opts(s.token, 'WAREHOUSE_ID', { DECISION_NO: c.dec, CONTRACT_NO: c.contract });
      const rows = r.data || [];
      const byId = new Map(rows.map((o) => [String(o.value ?? o.VALUE), o]));
      const rec = { ...c, at: new Date().toISOString(), user: env(prefix + '_USER'), http: r.http, count: rows.length,
        ids: [...byId.keys()], options: rows, raw: r.raw };
      fs.writeFileSync(path.join(OUT, 'e2e-' + c.ca + '.json'), JSON.stringify(rec, null, 2), 'utf8');
      console.log(c.ca, 'http=' + r.http, 'n=' + rows.length, 'ids=' + rec.ids.join(','), r.raw ? 'RAW=' + r.raw : '');
    }
  } finally { await s.browser.close(); }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
