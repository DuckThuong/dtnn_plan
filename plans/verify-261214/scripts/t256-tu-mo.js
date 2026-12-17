'use strict';
/* T-256: chụp tự mở PNK/0016 kèm serial NHVK 38018. Gốc: t257-ac1.js. PM-2064 ca "nhánh chỉ có 1 PNK" — FE local :4400 (code T-237) + BE DEV, luong_chicuc3, CHỈ ĐỌC (chặn mọi ghi).
 * Nhánh 15/QĐ-CC-KV3 thật có 2 PNK (0008, 0014). argv[2]='mock': chặn phản hồi GET import-serial/vouchers, chỉ giữ PNK/0008 (giả lập nhánh 1 PNK).
 * argv[2]='that': không giả, đối chứng ca 2 PNK. */
const fs = require('fs'); const path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://localhost:4400';
const MODE = 'that'; // T-254 AC-2: dữ liệu thật, không giả phản hồi
const OUT = path.join(__dirname, '..', 'PM-2064', 'T-256-nhvk', 'tu-mo');
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const env = (n) => fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(n + '=')).slice(n.length + 1).trim();
const WRITE_RE = /(save|create|update|submit|approve|reject|delete|sign|start|finish|import|upload|cancel)/i;
const ALLOW_RE = /(field-options\/batch|search|export|render|preview|download|template|token|openid|auth\/realms|grid-rows)/i;
const KEEP = 'PNK/0008/2026/CC-KV3';

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
  const page = await ctx.newPage();
  const blocked = []; const log = { mode: MODE, steps: [], vouchers: [] };
  await ctx.route('**/*', async (r) => {
    const q = r.request(); const m = q.method(); const u = q.url();
    if (['PUT', 'PATCH', 'DELETE'].includes(m) || (m === 'POST' && WRITE_RE.test(u) && !ALLOW_RE.test(u))) { blocked.push(m + ' ' + u); return r.abort(); }
    if (m === 'GET' && /import-serial\/vouchers/.test(u)) {
      const res = await r.fetch();
      const txt = await res.text();
      let body = null; try { body = JSON.parse(txt); } catch (_) { /* */ }
      const rows = body && Array.isArray(body.data) ? body.data : null;
      const entry = { url: decodeURIComponent(u.replace(/^https?:\/\/[^/]+/, '')), realRows: rows ? rows.map((x) => x.docNo) : txt.slice(0, 300) };
      log.vouchers.push(entry);
      return r.fulfill({ response: res, body: txt });
    }
    return r.continue();
  });
  const tree = () => page.locator('cdtnn-process-tree-panel');
  async function step(name, fn, wait) {
    try { await fn(); } catch (e) { log.steps.push({ step: name, error: e.message }); }
    await page.waitForTimeout(wait);
    const body = await page.evaluate(() => document.body.innerText);
    const e = {
      step: name, url: decodeURIComponent(page.url()),
      chuaChonPhieu: /Chưa chọn phiếu/.test(body), nhacChon: /Chọn một phiếu nhập kho/.test(body),
      soPhieuTrenForm: await page.locator('input').evaluateAll((els) => els.map((x) => x.value).filter((v) => /^PNK\//.test(v)).slice(0, 3)),
      serialHeader: (body.match(/Danh sách serial[^\n]*/) || [])[0] || null,
      coSerial: /E2E-261214-SN-2064-1/.test(body) || (await page.locator('input').evaluateAll((els) => els.some((x) => x.value === 'E2E-261214-SN-2064-1'))),
    };
    log.steps.push(e);
    await page.screenshot({ path: path.join(OUT, name + '.png') });
    console.log(name, JSON.stringify(e));
  }
  try {
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    if (!(await page.locator('input[name=username], #username').count())) {
      const b = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
      if (await b.count()) { await b.click(); await page.waitForTimeout(3000); }
    }
    await page.waitForSelector('input[name=username], #username', { timeout: 90000 }); await page.locator('input[name=username], #username').first().fill(env('DTNN_CHICUC3_USER'));
    await page.locator('input[name=password], #password').first().fill(env('DTNN_CHICUC3_PASSWORD'));
    await Promise.all([page.waitForURL((u) => u.toString().startsWith(BASE), { timeout: 60000 }), page.locator('input[type=submit], button[type=submit], #kc-login').first().click()]);
    await page.waitForTimeout(5000);
    await step('1-mo-cay-396', async () => { await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/38008?docCode=QDNH&mode=view&goods=VT&method=NHAP_KHAC&tab=grp_KHU_VUC', { waitUntil: 'domcontentloaded' }); }, 12000);
    await step('2-node-NHVK', async () => { await tree().getByText('Nhập hàng vào kho', { exact: true }).first().click(); }, 10000);
    await step('3-F5', async () => { await page.reload({ waitUntil: 'domcontentloaded' }); }, 14000);
    await step('4-vao-lai-node', async () => { await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/38008?docCode=QDNH&mode=view&goods=VT&method=NHAP_KHAC&tab=grp_KHU_VUC', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(12000); await tree().getByText('Nhập hàng vào kho', { exact: true }).first().click(); }, 10000);  } catch (e) { log.error = e.message; }
  finally {
    log.blocked = blocked;
    fs.writeFileSync(path.join(OUT, 'log.json'), JSON.stringify(log, null, 2), 'utf8');
    fs.writeFileSync(path.join(OUT, 'network-blocked.json'), JSON.stringify(blocked, null, 2), 'utf8');
    console.log(JSON.stringify({ vouchers: log.vouchers, blocked, error: log.error }, null, 1));
    await browser.close();
  }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });

