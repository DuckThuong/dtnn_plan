'use strict';
/* T-310 AC-1/AC-2: SSO thật (DTNN_ADMIN) -> gọi category-service DEV (chỉ GET) lấy cấu hình loại chứng từ + tải mẫu in đang gắn.
 * KHÔNG in / ghi token, mật khẩu. node api-dev.js <outDir> */
const fs = require('fs');
const path = require('path');
const { call, who, env } = require('../../T-308/e2e/lib');
const CAT = 'http://10.15.24.72:8091/api';
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
// Đăng nhập SSO qua FE local :4400 (web DEV :8095 không hiện form đăng nhập lúc chạy), bắt Bearer FE gửi đi.
async function getToken(prefix) {
  const WEB = 'http://localhost:4400';
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  try {
    const page = await browser.newPage();
    let captured = null;
    page.on('request', (req) => {
      const h = req.headers().authorization;
      if (!captured && h && /^Bearer eyJ/.test(h)) captured = h.slice(7);
    });
    await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    if (!(await page.locator('input[name=username], #username').count())) {
      const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
      if (await btn.count()) { await btn.click(); await page.waitForTimeout(3000); }
    }
    await page.locator('input[name=username], #username').first().fill(env(prefix + '_USER'));
    await page.locator('input[name=password], #password').first().fill(env(prefix + '_PASSWORD'));
    await Promise.all([
      page.waitForURL((u) => u.toString().startsWith(WEB), { timeout: 40000 }),
      page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
    ]);
    for (let i = 0; i < 10 && !captured; i++) await page.waitForTimeout(500);
    if (!captured) {
      await page.goto(`${WEB}/document-dynamic/menu/NHAP_HANG_QT/38033?docCode=BBGN&mode=view`, { waitUntil: 'domcontentloaded' });
      for (let i = 0; i < 30 && !captured; i++) await page.waitForTimeout(500);
    }
    if (!captured) throw new Error('không bắt được Bearer');
    return captured;
  } finally { await browser.close(); }
}

(async () => {
  const out = process.argv[2];
  const t = await getToken('DTNN_ADMIN');
  const log = [`at=${new Date().toISOString()} ${who(t).replace(/sub=.*/, '')}`];
  const tpl = {};
  for (const code of ['BBXNKL', 'BBDC', 'BBGN', 'BKCH']) {
    const r = await call(t, 'GET', `/doc-type/code/${code}`, undefined, CAT);
    fs.writeFileSync(path.join(out, `doctype-${code}.json`), r.text, 'utf8');
    const d = r.json && r.json.data;
    log.push(`GET ${r.url} -> ${r.status}`);
    if (!d) continue;
    tpl[code] = d.templatePath;
    // tìm mọi nút có fieldKey BUDGET_REL_CODE trong cây JSON
    const hits = [];
    (function walk(o, p) {
      if (Array.isArray(o)) return o.forEach((x, i) => walk(x, p + '[' + i + ']'));
      if (o && typeof o === 'object') {
        if (o.fieldKey === 'BUDGET_REL_CODE' || o.placeholder === '${BUDGET_REL_CODE}') {
          const s = {}; for (const k of Object.keys(o)) if (o[k] === null || typeof o[k] !== 'object') s[k] = o[k];
          hits.push(p + ' ' + JSON.stringify(s));
        }
        for (const k of Object.keys(o)) walk(o[k], p + '.' + k);
      }
    })(d, code);
    log.push(`  templatePath=${d.templatePath}`);
    hits.forEach((h) => log.push('  ' + h.slice(0, 900)));
  }
  for (const code of ['BKCH', 'BBGN']) {
    const p = tpl[code]; if (!p) continue;
    for (const cand of [p, p.replace(/^category\//, '')]) {
      const r = await fetch(`${CAT}/document/download?path=${encodeURIComponent(cand)}`, { headers: { Authorization: 'Bearer ' + t } });
      const buf = Buffer.from(await r.arrayBuffer());
      log.push(`download ${code} path=${cand} -> ${r.status} ${buf.length}B`);
      if (r.status === 200 && buf.slice(0, 2).toString() === 'PK') { fs.writeFileSync(path.join(out, `mau-in-${code}-dev.docx`), buf); break; }
    }
  }
  fs.writeFileSync(path.join(out, 'api-dev-log.txt'), log.join('\n'), 'utf8');
  console.log(log.join('\n'));
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
