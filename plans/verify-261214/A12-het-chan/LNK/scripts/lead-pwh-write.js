'use strict';
/* Helper Playwright cho DEV — chép từ pwh.js. CHỈ cho phép đúng các request ghi khai trong allowWrites
 * (method + regex đường dẫn); mọi request ghi khác vẫn bị chặn và ghi log. Không in mật khẩu / token. */
const fs = require('fs');
const path = require('path');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WEB = 'http://10.15.24.72:8095';
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');

function env(name) {
  const line = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(name + '='));
  if (!line) throw new Error('thiếu ' + name);
  return line.slice(name.length + 1).trim();
}

const WRITE_RE = /(save|create|update|submit|approve|reject|delete|sign|start|finish|import|upload|cancel)/i;
const ALLOW_RE = /(field-options\/batch|search|export|render|preview|download|template)/i;

/** allowWrites: [{ method: 'PUT', re: /^\/config-engine\/api\/business-minutes\/update$/ }] — so với pathname (bỏ query). */
async function open({ userKey = 'DTNN_ADMIN_USER', passKey = 'DTNN_ADMIN_PASSWORD', outDir, downloads = false, allowWrites = [], logPrefix = '' } = {}) {
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, acceptDownloads: downloads });
  const page = await context.newPage();
  const blocked = [];
  const allowed = [];
  const responses = [];
  let bearer = null;
  const isAllowedWrite = (m, u) => {
    if (!u.startsWith(WEB + '/')) return false;
    const p = new URL(u).pathname;
    return allowWrites.some((a) => a.method === m && a.re.test(p));
  };
  await context.route('**/*', (r) => {
    const q = r.request(); const m = q.method(); const u = q.url();
    const isWrite = ['PUT', 'PATCH', 'DELETE'].includes(m) || (m === 'POST' && WRITE_RE.test(u) && !ALLOW_RE.test(u));
    if (isWrite) {
      if (isAllowedWrite(m, u)) {
        allowed.push({ at: new Date().toISOString(), method: m, url: u.replace(WEB, ''), body: (q.postData() || '').slice(0, 30000) });
        return r.continue();
      }
      blocked.push({ at: new Date().toISOString(), method: m, url: u.replace(WEB, '') });
      return r.abort();
    }
    return r.continue();
  });
  page.on('request', (req) => {
    const h = req.headers().authorization;
    if (h && /^Bearer eyJ/.test(h) && req.url().startsWith(WEB)) bearer = h.slice(7);
  });
  page.on('response', async (res) => {
    const u = res.url();
    if (!u.startsWith(WEB + '/') || !/\/api\//.test(u)) return;
    const m = res.request().method();
    const rec = { at: new Date().toISOString(), method: m, url: u.replace(WEB, ''), status: res.status() };
    if (isAllowedWrite(m, u)) { try { rec.body = (await res.text()).slice(0, 20000); } catch (_) { /* */ } }
    responses.push(rec);
  });
  await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  if (!(await page.locator('input[name=username], #username').count())) {
    const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
    if (await btn.count()) { await btn.click(); await page.waitForTimeout(2500); }
  }
  await page.locator('input[name=username], #username').first().fill(env(userKey));
  await page.locator('input[name=password], #password').first().fill(env(passKey));
  await Promise.all([
    page.waitForURL((u) => u.toString().startsWith(WEB), { timeout: 30000 }),
    page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
  ]);
  for (let i = 0; i < 30 && !bearer; i++) await page.waitForTimeout(500);
  async function apiGet(p) {
    return page.evaluate(async ({ url, t }) => {
      const r = await fetch(url, { headers: { Authorization: 'Bearer ' + t } });
      return { status: r.status, contentType: r.headers.get('content-type'), text: await r.text() };
    }, { url: WEB + p, t: bearer });
  }
  async function apiPost(p, body) { // chỉ endpoint đọc
    if (!ALLOW_RE.test(p)) throw new Error('POST không thuộc danh sách đọc: ' + p);
    return page.evaluate(async ({ url, t, b }) => {
      const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
      return { status: r.status, text: await r.text() };
    }, { url: WEB + p, t: bearer, b: body });
  }
  /** Ghi qua API — đi qua route nên vẫn bị chặn nếu không nằm trong allowWrites. */
  async function apiWrite(method, p, body) {
    if (!isAllowedWrite(method, WEB + p)) throw new Error('ghi không nằm trong allowWrites: ' + method + ' ' + p);
    return page.evaluate(async ({ url, t, b, m }) => {
      const r = await fetch(url, { method: m, headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
      return { status: r.status, text: await r.text() };
    }, { url: WEB + p, t: bearer, b: body, m: method });
  }
  function save(name, data) {
    if (!outDir) return;
    fs.writeFileSync(path.join(outDir, name), typeof data === 'string' ? data : JSON.stringify(data, null, 2), 'utf8');
  }
  async function close() {
    save(logPrefix + 'network-blocked.json', blocked);
    save(logPrefix + 'network-allowed-writes.json', allowed);
    save(logPrefix + 'network-api.json', responses);
    await browser.close();
  }
  return { browser, context, page, blocked, allowed, responses, apiGet, apiPost, apiWrite, save, close, hasToken: () => !!bearer, WEB };
}

module.exports = { open, WEB };
