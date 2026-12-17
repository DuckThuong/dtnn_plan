'use strict';
/* T-311 D42 E2E: FE :4400 (proxy /config-engine → config-engine LOCAL :8104), đăng nhập SSO thật.
 * Ca (a) Chi Cục hình thức thường (37405 XUAT_XBAN Dự thảo) PUT /update thiếu Số VB căn cứ → phải 400 câu D42.
 * Ca (b) Chi Cục Cứu trợ + Chỉ thị xuất = Khác, thiếu căn cứ → POST /create, KHÔNG được có câu D42.
 * Ca (c) Chi Cục ĐCNB (37237 Dự thảo) PUT /update thiếu căn cứ → chỉ câu 10936, không câu D42.
 * Không in/ghi mật khẩu, token. Kết quả: ../T-311/d42-e2e-result.json */
const fs = require('fs');
const path = require('path');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WEB = 'http://localhost:4400';
const OUT = path.resolve(__dirname, '..', 'T-311');
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const CE = '/config-engine/api/business-minutes';
const MSG_D42 = 'Quyết định xuất cấp Chi Cục phải có Số văn bản căn cứ';
const MSG_10936 = 'QĐ xuất điều chuyển nội bộ phải có Số văn bản căn cứ';

function env(name) {
  const line = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(name + '='));
  if (!line) throw new Error('thiếu ' + name);
  return line.slice(name.length + 1).trim();
}

(async () => {
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  let bearer = null;
  page.on('request', (req) => {
    const h = req.headers().authorization;
    if (h && /^Bearer eyJ/.test(h) && req.url().startsWith(WEB)) bearer = h.slice(7);
  });
  await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  if (!(await page.locator('input[name=username], #username').count())) {
    const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
    if (await btn.count()) { await btn.click(); await page.waitForTimeout(3000); }
  }
  await page.locator('input[name=username], #username').first().fill(env('DEV_ACC_LUONG_CHICUC3_USER'));
  await page.locator('input[name=password], #password').first().fill(env('DEV_ACC_LUONG_CHICUC3_PASSWORD'));
  await Promise.all([
    page.waitForURL((u) => u.toString().startsWith(WEB), { timeout: 60000 }),
    page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
  ]);
  for (let i = 0; i < 20 && !bearer; i++) await page.waitForTimeout(500);
  if (!bearer) { await page.goto(WEB + '/document-management', { waitUntil: 'domcontentloaded' }); for (let i = 0; i < 30 && !bearer; i++) await page.waitForTimeout(500); }
  if (!bearer) bearer = await page.evaluate(() => { for (const s of [localStorage, sessionStorage]) for (let i = 0; i < s.length; i++) { const v = s.getItem(s.key(i)) || ''; const m = v.match(/eyJ[\w-]+\.[\w-]+\.[\w-]+/); if (m) return m[0]; } return null; });
  if (!bearer) throw new Error('không lấy được token SSO');

  const call = (method, p, body) => page.evaluate(async ({ url, t, m, b }) => {
    const r = await fetch(url, { method: m, headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', 'X-Doc-Screen': 'DOCUMENT_MANAGEMENT' }, body: b ? JSON.stringify(b) : undefined });
    return { status: r.status, text: await r.text() };
  }, { url: WEB + p, t: bearer, m: method, b: body });

  const get = async (id) => { const r = await call('GET', `${CE}/${id}`); const d = JSON.parse(r.text).data; if (!d) console.log('GET', id, r.status, r.text.slice(0, 300)); return d; };
  const res = { at: new Date().toISOString(), web: WEB, backend: 'config-engine local :8104', user: 'DEV_ACC_LUONG_CHICUC3_USER (tên biến)', cases: {} };
  const summarize = (r) => { let msg = null; try { const j = JSON.parse(r.text); msg = j.message || (j.error && JSON.stringify(j.error)); res._last = j; } catch (_) { msg = r.text.slice(0, 300); } return { status: r.status, message: msg, body: r.text.slice(0, 1500) }; };

  // (a)
  const a0 = await get(37405);
  res.original37405 = { method: a0.method, EXPORT_DIRECTIVE: a0.attrs.EXPORT_DIRECTIVE, PARENT_DECISION_NO: a0.attrs.PARENT_DECISION_NO, GOODS: a0.gridAttrs && a0.gridAttrs.GOODS };
  // Điền đủ ô bắt buộc KHÁC của lưới (Thời hạn thực hiện) để chỉ còn ô Số văn bản căn cứ là biến số của ca thử.
  const a = { ...a0, gridAttrs: { ...a0.gridAttrs, GOODS: (a0.gridAttrs.GOODS || []).map((r) => ({ ...r, EXEC_FROM_DATE: r.EXEC_FROM_DATE || '2026-12-15', EXEC_TO_DATE: r.EXEC_TO_DATE || '2026-12-22' })) } };
  const aBody = { ...a, attrs: { ...a.attrs, PARENT_DECISION_NO: null } };
  const ra = summarize(await call('PUT', `${CE}/update`, aBody));
  res.cases.a = { id: 37405, method: a.attrs && a.attrs.METHOD, issuerLevel: a.attrs && a.attrs.ISSUER_LEVEL, request: { method: 'PUT', url: CE + '/update', headers: 'X-Doc-Screen: DOCUMENT_MANAGEMENT', PARENT_DECISION_NO: null }, response: ra,
    pass: ra.status >= 400 && String(ra.body).includes(MSG_D42) };

  // (c)
  const c = { ...a, method: 'XUAT_DCNB', attrs: { ...a.attrs, METHOD: 'XUAT_DCNB' } };
  res.cases.c_before = { PARENT_DECISION_NO: c.attrs && c.attrs.PARENT_DECISION_NO };
  const cBody = { ...c, attrs: { ...c.attrs, PARENT_DECISION_NO: null } };
  let cRestore = null;
  const rc = summarize(await call('PUT', `${CE}/update`, cBody));
  if (rc.status < 300) { const rr = await call('PUT', `${CE}/update`, a); cRestore = { status: rr.status }; }
  res.cases.c = { id: 37405, method: 'XUAT_DCNB (đổi tạm trong request)', issuerLevel: c.attrs && c.attrs.ISSUER_LEVEL, request: { method: 'PUT', url: CE + '/update', headers: 'X-Doc-Screen: DOCUMENT_MANAGEMENT', PARENT_DECISION_NO: null }, response: rc,
    pass: rc.status >= 400 && String(rc.body).includes(MSG_10936) && !String(rc.body).includes(MSG_D42) };

  // (b) POST /create bản MỚI (khuôn 37405): Hình thức = Cứu trợ + Chỉ thị xuất = Khác, bỏ trống căn cứ. Không đụng 37405.
  const bBody = { ...a, docHeaderId: null, docNo: null, approvalStatus: null, signatures: undefined, crossRefs: undefined, processKey: undefined,
    menuCode: 'XUAT_HANG_QT', categoryCode: a.attrs.GOODS_CATEGORY_CODE || 'LT', method: 'XUAT_CTRO', attrs: { ...a.attrs, METHOD: 'XUAT_CTRO', EXPORT_DIRECTIVE: 'Khác', PARENT_DECISION_NO: null, LY_DO_XUAT: 'Hỗ trợ Tết',
      EXPORT_DIRECTIVE_CONTENT: 'T311 D42 E2E ca (b) Cứu trợ + Khác', ABSTRACT: 'T311 D42 E2E ca (b) - bản thử, xoá được' } };
  const rb = summarize(await call('POST', `${CE}/create`, bBody));
  let createdId = null; try { const j = JSON.parse(rb.text); createdId = j.data && (j.data.docHeaderId || j.data.id || (typeof j.data === 'number' ? j.data : null)); } catch (_) { /* */ }
  res.cases.b = { request: { method: 'POST', url: CE + '/create', headers: 'X-Doc-Screen: DOCUMENT_MANAGEMENT', khuon: 37405, METHOD: 'XUAT_CTRO', EXPORT_DIRECTIVE: 'Khác', ISSUER_LEVEL: a.attrs && a.attrs.ISSUER_LEVEL, PARENT_DECISION_NO: null }, response: rb, createdId,
    pass: rb.status < 300 && !String(rb.body).includes(MSG_D42) };
  delete res._last;
  fs.writeFileSync(path.join(OUT, 'd42-e2e-result.json'), JSON.stringify(res, null, 2), 'utf8');
  for (const [k, v] of Object.entries(res.cases)) console.log(k, v.response ? v.response.status : '', v.pass, v.response ? String(v.response.message).slice(0, 200) : JSON.stringify(v));
  console.log('createdId', createdId);
  await browser.close();
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
