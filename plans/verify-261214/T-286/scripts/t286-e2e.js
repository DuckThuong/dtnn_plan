'use strict';
/*
 * T-286 (D8 + D47) — E2E local: FE local :4400 (proxy config-engine → BE local :8114, code HEAD thuongtd6/feat/update-qlnh), DB DEV.
 * argv[2]: 'ui'     — chỉ đọc: cây QĐ 18483 (nhánh 1 PNK 18542, NHVK 18543 hàng 26 không cờ) + màn NHVK; chặn mọi request ghi.
 *          'submit' — Gửi duyệt PNK argv[3] (mặc định 38000) qua BE DEV (code cũ) rồi BE local (code mới).
 * Tài khoản DTNN_ADMIN (bi-mat.env của phòng). KHÔNG in / ghi token, mật khẩu.
 */
const fs = require('fs');
const path = require('path');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FE = 'http://localhost:4400';
const DEV_API = 'http://10.15.24.72:8001/config-engine/api';
const LOCAL_API = 'http://localhost:8114/api';
const OUT = path.resolve(__dirname, '..', 'e2e');
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const env = (n) => fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(n + '=')).slice(n.length + 1).trim();
const READ_POST = /(field-options\/batch|grid-rows|\/search|render|preview|export|template|download|protocol\/openid-connect|decision-tree|import-serial\/vouchers)/i;
const SERIAL_BADGE = /Không áp dụng|Đang nhập|Hoàn thành|Hủy theo phiếu/;

async function login(page) {
  let token = null;
  page.on('request', (q) => { const h = q.headers().authorization; if (!token && h && /^Bearer eyJ/.test(h)) token = h.slice(7); });
  await page.goto(FE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000);
  if (!(await page.locator('input[name=username], #username').count())) {
    const b = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
    if (await b.count()) { await b.click(); await page.waitForTimeout(3000); }
  }
  await page.locator('input[name=username], #username').first().fill(env('DTNN_ADMIN_USER'));
  await page.locator('input[name=password], #password').first().fill(env('DTNN_ADMIN_PASSWORD'));
  await Promise.all([page.waitForURL((u) => u.toString().startsWith(FE), { timeout: 60000 }), page.locator('input[type=submit], button[type=submit], #kc-login').first().click()]);
  for (let i = 0; i < 30 && !token; i++) await page.waitForTimeout(500);
  return () => token;
}

async function ui(page, ctx) {
  const blocked = []; const api = [];
  await ctx.route('**/*', (r) => {
    const q = r.request(); const m = q.method(); const u = q.url();
    if (['PUT', 'PATCH', 'DELETE'].includes(m) || (m === 'POST' && !READ_POST.test(u) && /\/api\//.test(u))) { blocked.push(m + ' ' + u); return r.abort(); }
    return r.continue();
  });
  page.on('response', async (res) => {
    const u = res.url();
    if (/\/api\/.*(import-serial|decision-tree)/.test(u)) {
      let body = ''; try { body = await res.text(); } catch { /* bỏ qua */ }
      api.push({ m: res.request().method(), u: u.replace(FE, ''), s: res.status(), serial: (body.match(/"serialProgress\w*"\s*:\s*"[^"]*"|"serialApplicable"\s*:\s*\w+|"progressStatus"\s*:\s*"[^"]*"|"voucherNo"\s*:\s*"[^"]*"/g) || []).slice(0, 20) });
    }
  });
  await page.goto(FE + '/document-dynamic/menu/NHAP_HANG_QT/18483?docCode=QDNH&mode=view&goods=VT&method=NHAP_KHAC', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(15000);
  const tree = page.locator('cdtnn-process-tree-panel');
  const label = tree.getByText('Nhập hàng vào kho', { exact: true }).first();
  const out = { at: new Date().toISOString(), nodeFound: await label.count() };
  if (!out.nodeFound) {
    await page.screenshot({ path: path.join(OUT, '0-khong-thay-node.png'), fullPage: true });
    out.bodyHead = (await page.locator('body').innerText()).slice(0, 3000);
  } else {
    const row = label.locator('xpath=ancestor::*[@data-node-id][1]');
    out.nodeId = await row.getAttribute('data-node-id');
    out.nodeHtml = (await row.evaluate((el) => el.outerHTML)).slice(0, 3000);
    out.nodeText = await row.innerText();
    out.nodeHasBadge = SERIAL_BADGE.test(out.nodeText);
    out.nodeFilled = await row.evaluate((el) => !!el.closest('.is-doc-filled'));
    out.labelFontWeight = await label.evaluate((el) => getComputedStyle(el).fontWeight);
    out.itemClass = await row.evaluate((el) => (el.closest('[class*="is-doc"], li') || el.parentElement).className);
    await row.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, '1-cay-node-nhvk.png') });
    await label.click();
    await page.waitForTimeout(15000);
    const body = await page.locator('body').innerText();
    out.afterUrl = page.url();
    out.autoOpenPnk = body.includes('PNK/1854/2026/CC-HN');
    out.inputsPnk = await page.locator('input').evaluateAll((els) => els.map((e) => e.value).filter((v) => /^PNK\//.test(v)));
    out.khongApDungShown = body.includes('Không áp dụng');
    out.chuaChonPhieu = /Chưa chọn phiếu/.test(body);
    await page.screenshot({ path: path.join(OUT, '2-nhvk-tu-mo-1-pnk.png'), fullPage: true });
    fs.writeFileSync(path.join(OUT, '2-nhvk-body.txt'), body, 'utf8');
  }
  out.api = api; out.blocked = blocked;
  fs.writeFileSync(path.join(OUT, 'ui.json'), JSON.stringify(out, null, 2), 'utf8');
  console.log(JSON.stringify({ ...out, nodeHtml: undefined, bodyHead: undefined }, null, 2));
}

async function submit(token, id) {
  const res = {};
  for (const [tag, base] of [['dev-code-cu', DEV_API], ['local-code-moi', LOCAL_API]]) {
    const r = await fetch(`${base}/business-minutes/${id}/submit`, { method: 'PUT', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', 'X-Doc-Screen': 'DOCUMENT_MANAGEMENT' }, body: JSON.stringify({ signSubmitMode: 'INTERNAL' }) });
    res[tag] = { at: new Date().toISOString(), url: `${base}/business-minutes/${id}/submit`, status: r.status, body: (await r.text()).slice(0, 2000) };
    console.log(tag, r.status, res[tag].body.slice(0, 400));
    if (r.status === 200) break; // đã gửi được thì không gọi lại
  }
  fs.writeFileSync(path.join(OUT, `submit-${id}.json`), JSON.stringify(res, null, 2), 'utf8');
}

async function treeCompare(token, root) {
  const res = {};
  for (const [tag, base] of [['dev-code-cu', DEV_API], ['local-code-moi', LOCAL_API]]) {
    const r = await fetch(`${base}/business-minutes/${root}/decision-tree`, { headers: { Authorization: 'Bearer ' + token, 'X-Doc-Screen': 'DOCUMENT_MANAGEMENT' } });
    const j = JSON.parse(await r.text());
    const docs = [];
    const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (o.docTypeCode === 'NHVK') docs.push({ id: o.docHeaderId, docNo: o.docNo, voucherNo: o.voucherNo, progressStatus: o.progressStatus }); Object.values(o).forEach(walk); } };
    walk(j.data);
    res[tag] = { at: new Date().toISOString(), status: r.status, nhvk: docs };
    console.log(tag, r.status, JSON.stringify(docs));
  }
  fs.writeFileSync(path.join(OUT, `tree-${root}.json`), JSON.stringify(res, null, 2), 'utf8');
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const mode = process.argv[2] || 'ui';
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
    const page = await ctx.newPage();
    const tok = await login(page);
    if (mode === 'ui') await ui(page, ctx);
    else if (mode === 'tree') await treeCompare(tok(), process.argv[3] || '30421');
    else await submit(tok(), process.argv[3] || '38000');
  } finally { await browser.close(); }
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
