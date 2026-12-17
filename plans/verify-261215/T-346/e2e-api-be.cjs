'use strict';
/*
 * T-346 / PM-2543 — E2E LINE_NOTE của LNK Dự thảo: FE local :4400 -> config-engine local :8104 (DB DEV).
 * Đăng nhập Keycloak bằng DTNN_ADMIN_USER/PASSWORD (bi-mat.env), bắt Bearer từ request FE, rồi gọi API local.
 * KHÔNG in token / mật khẩu.
 *   node e2e-api.cjs get <id>                 -> render + detail, in grids.GOODS.rows
 *   node e2e-api.cjs put <id> <ghi chú|->      -> PUT update (GOODS dòng 1 LINE_NOTE = ghi chú; '-' = để trống), rồi đọc lại
 */
const fs = require('fs');
const path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FE = 'http://10.15.24.72:8095'; // đăng nhập SSO ở web DEV để lấy token; API gọi sang BE local :8104
const BE = 'http://localhost:8104/api';
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const env = (n) => { const l = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((x) => x.startsWith(n + '=')); if (!l) throw new Error('thiếu ' + n); return l.slice(n.length + 1).trim(); };

async function getToken() {
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  try {
    const page = await browser.newPage();
    let captured = null;
    page.on('request', (r) => { const h = r.headers().authorization; if (!captured && h && /^Bearer eyJ/.test(h) && r.url().startsWith(FE)) captured = h.slice(7); });
    await page.goto(FE + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    await page.locator('input[name=username], #username').first().fill(env((process.env.T346_ACC || 'DTNN_ADMIN') + '_USER'));
    await page.locator('input[name=password], #password').first().fill(env((process.env.T346_ACC || 'DTNN_ADMIN') + '_PASSWORD'));
    await Promise.all([
      page.waitForURL((u) => u.toString().startsWith(FE), { timeout: 30000 }),
      page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
    ]);
    for (let i = 0; i < 40 && !captured; i++) await page.waitForTimeout(500);
    if (!captured) throw new Error('không bắt được Bearer');
    return captured;
  } finally { await browser.close(); }
}

async function call(t, method, p, body) {
  const r = await fetch(BE + p, { method, headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let json = null; try { json = JSON.parse(text); } catch (_) { /* không phải JSON */ }
  return { status: r.status, json, text };
}

(async () => {
  const [cmd, id, note] = process.argv.slice(2);
  const t = await getToken();
  const show = async (label) => {
    const rd = await call(t, 'GET', `/business-minutes/render?code=LNK&id=${id}`);
    const g = ((rd.json && rd.json.data && rd.json.data.grids) || []).find((x) => x.gridKey === 'GOODS');
    console.log(`[${label}] GET render -> HTTP ${rd.status}; GOODS.cols có LINE_NOTE: ${!!(g && g.cols.some((c) => c.fieldKey === 'LINE_NOTE'))}; GOODS.rows[0] =`, JSON.stringify(g && g.rows[0]));
    const dt = await call(t, 'GET', `/business-minutes/${id}`);
    const d = dt.json && dt.json.data;
    console.log(`[${label}] GET detail -> HTTP ${dt.status}; approvalStatus=${d && d.approvalStatus}; gridAttrs.GOODS[0] =`, JSON.stringify(d && d.gridAttrs && d.gridAttrs.GOODS && d.gridAttrs.GOODS[0]));
    return { rd, dt };
  };
  const before = await show('TRƯỚC');
  if (cmd === 'put') {
    const d = before.dt.json.data;
    const grids = JSON.parse(JSON.stringify(d.gridAttrs));
    grids.GOODS[0].LINE_NOTE = note === '-' ? '' : note;
    const body = { ...d, gridAttrs: grids };
    fs.writeFileSync(path.join(__dirname, `put-${id}-${process.env.T346_ACC||'ADMIN'}-request.json`), JSON.stringify({ docHeaderId: id, gridAttrsGOODS0: grids.GOODS[0] }, null, 2), 'utf8');
    const up = await call(t, 'PUT', '/business-minutes/update', body);
    console.log(`PUT update -> HTTP ${up.status}`, up.text.slice(0, 400));
    await show('SAU');
  }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });

