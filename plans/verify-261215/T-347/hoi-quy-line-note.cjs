'use strict';
/*
 * T-347 / PM-2543 phần B — hồi quy cột LINE_NOTE của lưới ở các chứng từ cùng cơ chế. CHỈ ĐỌC (GET), không ghi.
 * FE local :4400 -> config-engine local :8104 (DB DEV). Bearer bắt từ request FE sau khi đăng nhập Keycloak
 * bằng DTNN_ADMIN_USER/PASSWORD (bi-mat.env). KHÔNG in token / mật khẩu.
 *   node hoi-quy-line-note.cjs
 */
const fs = require('fs');
const path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FE = 'http://localhost:4400';
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const env = (n) => { const l = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((x) => x.startsWith(n + '=')); if (!l) throw new Error('thiếu ' + n); return l.slice(n.length + 1).trim(); };

// code, id, gridKey, giá trị LINE_NOTE dòng 1 trong DB DEV (null = không có / rỗng)
const CASES = [
  ['BBGN', 21717, 'GOODS', '[QA-AUTO-VT-KH] ghi chú'],
  ['BBGN_X', 36960, 'GOODS', '[QA1201] Ghi chú'],
  ['LNK', 37569, 'GOODS', 'LanVT14_Ghi_chu_221.2'],
  ['BBLM', 363, 'SAMPLES', null],
  ['BBKTKHO', 5475, 'CRITERIA', null],
];

async function getToken() {
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  try {
    const page = await browser.newPage();
    let captured = null;
    page.on('request', (r) => { const h = r.headers().authorization; if (!captured && h && /^Bearer eyJ/.test(h) && r.url().startsWith(FE + '/config-engine/')) captured = h.slice(7); });
    await page.goto(FE + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    await page.locator('input[name=username], #username').first().fill(env('DTNN_ADMIN_USER'));
    await page.locator('input[name=password], #password').first().fill(env('DTNN_ADMIN_PASSWORD'));
    await Promise.all([
      page.waitForURL((u) => u.toString().startsWith(FE), { timeout: 30000 }),
      page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
    ]);
    for (let i = 0; i < 40 && !captured; i++) await page.waitForTimeout(500);
    if (!captured) throw new Error('không bắt được Bearer');
    return captured;
  } finally { await browser.close(); }
}

async function get(t, p) {
  const r = await fetch(FE + p, { headers: { Authorization: 'Bearer ' + t } });
  const text = await r.text();
  let json = null; try { json = JSON.parse(text); } catch (_) { /* không phải JSON */ }
  return { status: r.status, json };
}

(async () => {
  const t = await getToken();
  const out = [];
  for (const [code, id, gridKey, expected] of CASES) {
    const rd = await get(t, `/config-engine/api/business-minutes/render?code=${code}&id=${id}`);
    const dt = await get(t, `/config-engine/api/business-minutes/${id}`);
    const grids = (rd.json && rd.json.data && rd.json.data.grids) || [];
    const g = grids.find((x) => x.gridKey === gridKey);
    const colHas = !!(g && (g.cols || []).some((c) => c.fieldKey === 'LINE_NOTE'));
    const rows = (g && g.rows) || [];
    const renderVal = rows[0] ? rows[0].LINE_NOTE : undefined;
    const detRows = (dt.json && dt.json.data && dt.json.data.gridAttrs && dt.json.data.gridAttrs[gridKey]) || [];
    const detVal = detRows[0] ? detRows[0].LINE_NOTE : undefined;
    const okRender = expected === null ? true : renderVal === expected;
    const okDetail = expected === null ? true : detVal === expected;
    const res = { code, id, gridKey, httpRender: rd.status, httpDetail: dt.status, colLINE_NOTE: colHas, rowsRender: rows.length, expectedDB: expected, renderLINE_NOTE: renderVal === undefined ? '(không có khoá)' : renderVal, detailLINE_NOTE: detVal === undefined ? '(không có khoá)' : detVal, ketQua: (colHas && okRender && okDetail) ? 'ĐẠT' : 'KHÔNG ĐẠT' };
    out.push(res);
    console.log(JSON.stringify(res));
  }
  fs.writeFileSync(path.join(__dirname, 'ket-qua-hoi-quy.json'), JSON.stringify(out, null, 2), 'utf8');
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
