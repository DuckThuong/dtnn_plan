'use strict';
/* PM-2064 ca nhánh 1 PNK — FE local :4400 (code T-237) + BE DEV. CHỈ ĐỌC: chặn mọi request ghi. Không in mật khẩu/token. */
const fs = require('fs');
const path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://localhost:4400';
const OUT = path.join(__dirname, '..', 'PM-2064', 'lan-3');
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const env = (n) => fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(n + '=')).slice(n.length + 1).trim();
const WRITE_RE = /(save|create|update|submit|approve|reject|delete|sign|start|finish|import|upload|cancel)/i;
const ALLOW_RE = /(field-options\/batch|search|export|render|preview|download|template|token|openid|auth\/realms)/i;

const CASES = [
  { tag: '1pnk-1535', root: 36114, qd: 36125, expect: 'PNK/2404/2026/CC-HN' },
  { tag: '2pnk-1360', root: null, qd: 31388, expect: null },
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
  const page = await ctx.newPage();
  const blocked = []; const api = []; const consoleMsgs = []; page.on('console', (m) => { if (['error','warning'].includes(m.type())) consoleMsgs.push(m.type() + ': ' + m.text().slice(0, 300)); });
  await ctx.route('**/*', (r) => {
    const q = r.request(); const m = q.method(); const u = q.url();
    if (['PUT', 'PATCH', 'DELETE'].includes(m) || (m === 'POST' && WRITE_RE.test(u) && !ALLOW_RE.test(u))) { blocked.push(m + ' ' + u); return r.abort(); }
    return r.continue();
  });
  page.on('response', (res) => { const u = res.url(); if (/\/api\//.test(u) && /import-serial|business-minutes|render|decision-tree/.test(u)) api.push({ m: res.request().method(), u, s: res.status() }); });
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000);
  if (!(await page.locator('input[name=username], #username').count())) {
    const b = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
    if (await b.count()) { await b.click(); await page.waitForTimeout(3000); }
  }
  await page.locator('input[name=username], #username').first().fill(env('DTNN_ADMIN_USER'));
  await page.locator('input[name=password], #password').first().fill(env('DTNN_ADMIN_PASSWORD'));
  await Promise.all([page.waitForURL((u) => u.toString().startsWith(BASE), { timeout: 60000 }), page.locator('input[type=submit], button[type=submit], #kc-login').first().click()]);
  await page.waitForTimeout(4000);
  const result = [];
  for (const c of CASES) {
    api.length = 0;
    await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${c.qd}?docCode=QDNH&mode=view&goods=VT&method=NHAP_DTHAU`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(9000);
    const node = page.getByText('Nhập hàng vào kho', { exact: true }).first();
    const hasNode = await node.count(); if (hasNode) { const html = await node.evaluate((el) => { let p = el; for (let i = 0; i < 4 && p.parentElement; i++) p = p.parentElement; return p.outerHTML.slice(0, 1500); }); fs.writeFileSync(path.join(OUT, c.tag + '-node-html.txt'), html, 'utf8'); }
    if (hasNode) { await page.locator('[data-node-id="chi-cuc-1-sp_NHVK"]').first().click(); await page.waitForTimeout(2500); fs.writeFileSync(path.join(OUT, c.tag + '-sau-click.txt'), JSON.stringify({ url: page.url(), toast: await page.locator('.p-toast, .toast, [role=alert], .ant-message, mat-snack-bar-container').allInnerTexts(), cons: consoleMsgs.slice(-15) }, null, 2), 'utf8'); await page.screenshot({ path: path.join(OUT, c.tag + '-sau-click.png') }); await page.waitForTimeout(7000); if (/docCode=QDNH/.test(page.url()) && c.root) { await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=NHVK&treeNode=chi-cuc-1-sp_NHVK&goods=VT&method=NHAP_DTHAU&treeRoot=' + c.root, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(12000); } }
    const snap = async (suffix) => {
      await page.screenshot({ path: path.join(OUT, `${c.tag}-${suffix}.png`), fullPage: false });
      const body = await page.locator('body').innerText();
      return {
        url: page.url(),
        chuaChon: /Chưa chọn phiếu/.test(body),
        nhacChon: /Chọn một phiếu nhập kho/.test(body),
        coSoPhieu: c.expect ? body.includes(c.expect) : null,
        inputs: await page.locator('input').evaluateAll((els) => els.map((e) => e.value).filter((v) => /^PNK\//.test(v))),
      };
    };
    const vao = await snap('1-vao-node');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(10000);
    const f5 = await snap('2-f5');
    result.push({ ...c, hasNode, vao, f5, api: [...api] });
  }
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ result, blocked }, null, 2), 'utf8');
  console.log(JSON.stringify({ result: result.map((r) => ({ tag: r.tag, hasNode: r.hasNode, vao: r.vao, f5: r.f5 })), blocked }, null, 2));
  await browser.close();
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });





