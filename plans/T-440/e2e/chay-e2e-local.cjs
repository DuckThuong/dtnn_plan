'use strict';
/* T-440 E2E local: FE :4400 + BE local (CE_LOCAL). Chặn mọi request ghi trừ POST grid-import (chỉ đọc) và Keycloak.
 * node t440.cjs   (env: BASE, CE_LOCAL, DEV_BE tùy chọn cho ca A/B). Không in/ghi mật khẩu, token. */
const fs = require('fs'); const path = require('path'); const util = require('util');
const mask = (a) => a.map((x) => (typeof x === 'string' ? x : util.inspect(x, { depth: 5 })).replace(/eyJ[A-Za-z0-9_\-.%]+/g, '***'));
for (const k of ['log', 'error', 'warn']) { const o = console[k].bind(console); console[k] = (...a) => o(...mask(a)); }
const { chromium } = require('C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core');
const SECRETS = path.join(process.env.APPDATA, 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const env = (n) => { const l = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((x) => x.startsWith(n + '=')); if (!l) throw new Error('thiếu ' + n); return l.slice(n.length + 1).trim(); };
const BASE = process.env.BASE || 'http://localhost:4400';
const CE = process.env.CE_LOCAL || 'http://localhost:8124';
const DEV_BE = process.env.DEV_BE || 'http://10.15.24.72:8095/config-engine/api';
const E2E = __dirname;
const TMP = path.join(require('os').tmpdir(), 't440-e2e'); fs.mkdirSync(TMP, { recursive: true });
const NHVK = '29556'; const PNK = 'PNK/2153/2026/CC-HN';
const ONLY = process.env.ONLY || 'api,ui';

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
  const page = await ctx.newPage();
  let auth = null; const blocked = []; const ceHits = []; const out = { base: BASE, ce: CE, nhvk: NHVK, pnk: PNK };
  page.on('request', (r) => { const h = r.headers().authorization; if (h && /^Bearer /.test(h)) auth = h; });
  const isGridImport = (u, m) => m === 'POST' && /\/business-minutes\/grid-import(\?|$)/.test(new URL(u).pathname + '');
  const isKeycloak = (u) => /10\.15\.24\.36:7080/.test(u);
  // 1) chặn ghi chung (mọi host)
  await ctx.route('**/*', (route) => {
    const r = route.request(); const m = r.method(); const u = r.url();
    if (['GET', 'HEAD', 'OPTIONS'].includes(m) || isKeycloak(u) || isGridImport(u, m) || /\/(search|options|field-options|batch|lookup|render|resolve|tree|count|check|labels?|policy|grid-rows|row-flags|ref-links|list|query)(\/|\?|$)/i.test(new URL(u).pathname) && !/(save|create|update|delete|submit|approve|sign|upload|cancel)/i.test(u)) return route.continue();
    blocked.push(m + ' ' + u); return route.abort();
  });
  // 2) /config-engine/api/** của trang ⇒ BE local (đăng ký sau nên ưu tiên trước); vẫn áp luật chặn ghi
  await ctx.route('**/config-engine/api/**', async (route) => {
    const r = route.request(); const m = r.method(); const u = new URL(r.url());
    const readPost = /\/(search|options|field-options|batch|lookup|render|resolve|tree|count|check|labels?|policy|grid-rows|row-flags|ref-links|list|query)(\/|$)/i.test(u.pathname) && !/(save|create|update|delete|submit|approve|sign|upload|cancel)/i.test(u.pathname);
    if (!['GET', 'HEAD', 'OPTIONS'].includes(m) && !isGridImport(r.url(), m) && !readPost) { blocked.push(m + ' ' + r.url()); return route.abort(); }
    const target = CE + u.pathname.replace(/^.*?\/config-engine\/api/, '/api') + u.search;
    ceHits.push(m + ' ' + target.replace(CE, ''));
    try { const resp = await route.fetch({ url: target }); return route.fulfill({ response: resp }); } catch (e) { console.log('CE_LOCAL fail', target.replace(CE, ''), e.message.split('\n')[0]); return route.abort(); }
  });

  // Chromium không đưa thân multipart có File (blob trên đĩa) cho route.fetch ⇒ đổi File thành File trong bộ nhớ trước khi gửi,
  // nội dung tệp giữ nguyên byte, chỉ áp cho grid-import.
  await ctx.addInitScript(() => {
    const rebuild = async (fd) => { const n = new FormData(); for (const [k, v] of fd.entries()) { if (v instanceof File) { const b = await v.arrayBuffer(); n.append(k, new File([new Uint8Array(b)], v.name, { type: v.type }), v.name); } else n.append(k, v); } return n; };
    const open0 = XMLHttpRequest.prototype.open; const send0 = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (m, u, ...r) { this.__u = String(u); return open0.call(this, m, u, ...r); };
    XMLHttpRequest.prototype.send = function (body) { if (body instanceof FormData && /grid-import/.test(this.__u || '')) { rebuild(body).then((n) => send0.call(this, n)); return; } return send0.call(this, body); };
    const f0 = window.fetch; window.fetch = async function (input, init) { const u = typeof input === 'string' ? input : input && input.url; if (init && init.body instanceof FormData && /grid-import/.test(u || '')) init = { ...init, body: await rebuild(init.body) }; return f0.call(this, input, init); };
  });
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.locator('#username').first().waitFor({ timeout: 150000 });
  await page.fill('#username', env('DTNN_ADMIN_USER')); await page.fill('#password', env('DTNN_ADMIN_PASSWORD'));
  await page.click('#kc-login');
  for (let i = 0; i < 60 && !auth; i++) await page.waitForTimeout(1000);
  if (!auth) { console.log('LOGIN FAILED'); await browser.close(); return; }
  console.log('login ok');

  const importApi = async (baseUrl, file) => {
    const r = await ctx.request.post(baseUrl + '/business-minutes/grid-import', {
      headers: { authorization: auth },
      multipart: { code: 'NHVK', gridKey: 'SERIAL_PART', file: { name: file, mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: fs.readFileSync(path.join(E2E, file)) } },
    });
    const txt = await r.text(); let body; try { body = JSON.parse(txt); } catch { body = txt; }
    return { request: { method: 'POST', url: baseUrl + '/business-minutes/grid-import', form: { code: 'NHVK', gridKey: 'SERIAL_PART', file } }, status: r.status(), at: new Date().toISOString(), body };
  };

  if (ONLY.includes('api')) {
    const t = await importApi(CE + '/api', 'trung.xlsx');
    fs.writeFileSync(path.join(E2E, 'api-trung.json'), JSON.stringify(t, null, 2), 'utf8');
    console.log('CA1', t.status, JSON.stringify(t.body).slice(0, 600));
    const k = await importApi(CE + '/api', 'khong-trung.xlsx');
    fs.writeFileSync(path.join(E2E, 'api-khong-trung.json'), JSON.stringify(k, null, 2), 'utf8');
    console.log('CA2', k.status, JSON.stringify(k.body).slice(0, 800));
    if (process.env.AB === '1') {
      const d = await importApi(DEV_BE, 'trung.xlsx');
      fs.writeFileSync(path.join(E2E, 'api-trung-be-dev-thamkhao.json'), JSON.stringify(d, null, 2), 'utf8');
      console.log('CA_AB (BE DEV)', d.status, JSON.stringify(d.body).slice(0, 600));
    }
  }

  if (ONLY.includes('ui')) {
    for (const [tag, file] of [['ca3-trung', 'trung.xlsx'], ['ca4-khong-trung', 'khong-trung.xlsx']].filter(([t]) => !process.env.UI_CASE || t.startsWith(process.env.UI_CASE))) {
      const cur = { file, imports: [], toasts: [] };
      const onResp = async (res) => { if (/grid-import/.test(res.url())) { const it = { url: res.url().replace(BASE, ''), status: res.status() }; try { it.body = (await res.text()).slice(0, 1500); } catch {} try { it.form = (res.request().postDataBuffer() || Buffer.alloc(0)).toString('latin1').match(/name="gridKey"\r\n\r\n([A-Z_]+)/)?.[1]; } catch {} cur.imports.push(it); } };
      page.on('response', onResp);
      try {
        const row = page.locator('tr', { hasText: PNK }).first();
        for (let i = 1; ; i++) {
          await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${NHVK}?docCode=NHVK&mode=view&goods=VT&method=NHAP_DTHAU`, { waitUntil: 'domcontentloaded' });
          try { await row.waitFor({ timeout: 30000 }); break; } catch (e) { if (i >= 5) throw e; }
        }
        await page.waitForTimeout(3000);
        await row.click(); await page.waitForTimeout(7000);
        await page.locator('text=/Quản lý serial theo thiết bị và bộ phận/').first().click(); await page.waitForTimeout(5000);
        const sec = page.locator('text=/QUẢN LÝ SERIAL/i').first();
        const snap = () => page.evaluate(() => { const b = document.body.innerText; const i = b.search(/QUẢN LÝ SERIAL/i); return i < 0 ? null : b.slice(i, i + 1800).replace(/\s*\n\s*/g, ' ¦ '); });
        const inputs = () => page.evaluate(() => [...document.querySelectorAll('input[type=text], input:not([type])')].map((e) => e.value).filter((v) => /T440|MRX/.test(v)));
        cur.truoc = await snap(); cur.inputsTruoc = await inputs();
        const btn = page.locator('button:visible', { hasText: 'Nhập từ Excel' }).first();
        cur.btnEnabled = await btn.isEnabled();
        const [fc] = await Promise.all([page.waitForEvent('filechooser', { timeout: 20000 }), btn.click()]);
        await fc.setFiles(path.join(E2E, file));
        await page.waitForTimeout(2500);
        cur.toasts = (await page.locator('.p-toast-message').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
        await sec.scrollIntoViewIfNeeded().catch(() => {});
        await page.evaluate(() => document.querySelectorAll('input[type=password]').forEach((e) => { e.value = ''; e.style.filter = 'blur(8px)'; }));
        await page.screenshot({ path: path.join(E2E, tag + '-thongbao.png') });
        await page.waitForTimeout(5000);
        cur.toastsSau = (await page.locator('.p-toast-message').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
        cur.sau = await snap(); cur.inputsSau = await inputs();
        cur.luoiGiuNguyen = JSON.stringify(cur.inputsTruoc) === JSON.stringify(cur.inputsSau);
        await sec.scrollIntoViewIfNeeded().catch(() => {});
        await page.screenshot({ path: path.join(E2E, tag + '-luoi.png'), fullPage: true });
        const tb2 = page.locator('text=/Thiết bị 2/').first();
        if (await tb2.count()) { await tb2.scrollIntoViewIfNeeded(); await page.waitForTimeout(800); await page.screenshot({ path: path.join(E2E, tag + '-luoi-thiet-bi-2.png') }); }
      } catch (e) { cur.error = e.message.split('\n')[0]; await page.screenshot({ path: path.join(TMP, tag + '-loi.png') }).catch(() => {}); }
      page.off('response', onResp);
      out[tag] = cur;
      console.log(tag, JSON.stringify(cur, null, 1));
    }
  }
  out.blocked = blocked; out.ceHitsGridImport = ceHits.filter((h) => /grid-import/.test(h)); out.ceHitsTotal = ceHits.length;
  fs.writeFileSync(path.join(TMP, 'run-' + Date.now() + '.json'), JSON.stringify(out, null, 2), 'utf8');
  console.log('BLOCKED', JSON.stringify(blocked)); console.log('CE grid-import hits', JSON.stringify(out.ceHitsGridImport), 'total CE hits', ceHits.length);
  await browser.close();
})().catch((e) => { console.error('FATAL', e.message); process.exit(1); });
