'use strict';
/* PM-2064 T-252 — khung chạy 1 bước dựng dữ liệu KV3 qua GIAO DIỆN DEV.
 * - Mở trình duyệt qua lead-pwh-write.js với allowWrites khai báo.
 * - Thêm route CHẶT: mọi request không phải GET/HEAD/OPTIONS mà KHÔNG nằm trong allowWrites và không phải POST đọc ⇒ chặn + log.
 * - Ghi log mọi request ghi được cho qua (method, url, status, body cắt ngắn) vào <OUT>/<step>-writes.json.
 * Không in/ghi mật khẩu, token. */
const fs = require('fs');
const path = require('path');
const { open, WEB } = require('./lead-pwh-write.js');

const BASE_OUT = path.resolve(__dirname, '..', 'run');
const READ_POST = /(field-options\/batch|field-options|grid-rows|\/search|search-all|render|preview|export|template|download|lookup|ref-links|count-by-status|row-flags|unique-check|submitter-check|approval-methods|list-status-options|handover-certificate-check|stock-serials|decision-tree|finish-execution\/check|export-submit-check|protocol\/openid-connect|\/check$)/i;

const CE = '/config-engine/api/business-minutes';
const W = {
  create: { method: 'POST', re: new RegExp('^' + CE + '/create$') },
  update: { method: 'PUT', re: new RegExp('^' + CE + '/update$') },
  saveSubmit: { method: 'POST', re: new RegExp('^' + CE + '/save-and-submit$') },
  reserve: { method: 'POST', re: new RegExp('^' + CE + '/reserve-number$') },
  submit: { method: 'POST', re: new RegExp('^' + CE + '/\\d+/submit$') },
  submitPut: { method: 'PUT', re: new RegExp('^' + CE + '/\\d+/submit$') },
  signersPut: { method: 'PUT', re: new RegExp('^' + CE + '/\\d+/signers$') },
  approve: { method: 'POST', re: new RegExp('^' + CE + '/\\d+/approve$') },
  approvePut: { method: 'PUT', re: new RegExp('^' + CE + '/\\d+/approve$') },
  reject: { method: 'POST', re: new RegExp('^' + CE + '/\\d+/reject$') },
  rejectPut: { method: 'PUT', re: new RegExp('^' + CE + '/\\d+/reject$') },
  startExec: { method: 'POST', re: new RegExp('^' + CE + '/\\d+/start-execution$') },
  handSigned: { method: 'POST', re: new RegExp('^' + CE + '/\\d+/hand-signed$') },
  docUpload: { method: 'POST', re: /^\/config-engine\/api\/documents\/upload$/ },
};

async function run({ step, userKey, passKey, allow = [], fn }) {
  const OUT = path.join(BASE_OUT, step);
  fs.mkdirSync(OUT, { recursive: true });
  const allowWrites = allow.map((k) => (typeof k === 'string' ? W[k] : k));
  const s = await open({ userKey, passKey, outDir: OUT, allowWrites, downloads: true });
  const { page, context } = s;
  const strictBlocked = [];
  const passedWrites = [];
  await context.route('**/*', (r) => {
    const q = r.request(); const m = q.method(); const u = q.url();
    if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return r.fallback();
    const p = u.startsWith(WEB + '/') ? new URL(u).pathname : u;
    if (allowWrites.some((a) => a.method === m && a.re.test(p))) {
      passedWrites.push({ at: new Date().toISOString(), method: m, url: u.replace(WEB, ''), body: (q.postData() || '').slice(0, 20000) });
      return r.continue();
    }
    if (m === 'POST' && READ_POST.test(u)) return r.continue();
    strictBlocked.push({ at: new Date().toISOString(), method: m, url: u.replace(WEB, ''), body: (q.postData() || '').slice(0, 3000) });
    return r.abort();
  });
  const writeResp = [];
  page.on('response', async (res) => {
    const q = res.request(); const m = q.method(); const u = res.url();
    if (!u.startsWith(WEB + '/') || m === 'GET') return;
    const p = new URL(u).pathname;
    if (!allowWrites.some((a) => a.method === m && a.re.test(p))) return;
    let body = ''; try { body = (await res.text()).slice(0, 8000); } catch (_) { /* */ }
    writeResp.push({ at: new Date().toISOString(), method: m, url: u.replace(WEB, ''), status: res.status(), body });
  });
  let n = 0;
  const log = { step, user: userKey, allow: allowWrites.map((a) => a.method + ' ' + a.re), events: [] };
  const h = {
    page, s, WEB, OUT, log,
    ev: (x) => { log.events.push({ at: new Date().toISOString(), ...x }); console.log(JSON.stringify(x).slice(0, 600)); },
    shot: async (name, full = false) => { n += 1; const f = String(n).padStart(2, '0') + '-' + name + '.png'; await page.screenshot({ path: path.join(OUT, f), fullPage: full }); return f; },
    dump: async (name) => { const t = await page.locator('body').innerText(); fs.writeFileSync(path.join(OUT, name + '.txt'), t, 'utf8'); return t; },
    wait: (ms) => page.waitForTimeout(ms),
    toasts: async () => page.locator('.p-toast-message').allInnerTexts().catch(() => []),
    buttons: async () => page.locator('button:visible').evaluateAll((els) => els.map((e) => ((e.innerText || e.getAttribute('aria-label') || '').trim() + (e.disabled ? ' (disabled)' : ''))).filter(Boolean)),
    api: (p) => s.apiGet(p),
  };
  try {
    await fn(h);
  } catch (e) {
    log.error = e.message;
    console.log('LỖI', e.message);
    await page.screenshot({ path: path.join(OUT, 'zz-loi.png') }).catch(() => {});
    await h.dump('zz-loi').catch(() => {});
  } finally {
    log.strictBlocked = strictBlocked;
    log.helperBlocked = s.blocked;
    log.passedWrites = passedWrites;
    log.writeResponses = writeResp;
    fs.writeFileSync(path.join(OUT, 'log.json'), JSON.stringify(log, null, 2), 'utf8');
    console.log('KẾT: passed=' + passedWrites.map((w) => w.method + ' ' + w.url).join(' | ') + ' ; blocked=' + strictBlocked.map((b) => b.method + ' ' + b.url).join(' | ') + ' ; err=' + (log.error || ''));
    await s.close();
  }
}

module.exports = { run, W, WEB, BASE_OUT };

