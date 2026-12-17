// T-313 — E2E D39 (lọc Loại văn bản + Trạng thái thực hiện) / D40 (icon Tải file dòng nguồn ke-hoach) + cột Thao tác ghim phải.
// Không ghi DB, không sửa mã. Mật khẩu đọc từ bi-mat.env vào bộ nhớ, KHÔNG in/ghi ra đâu cả; ô mật khẩu không bao giờ được chụp.
// Chạy: node e2e-d39-d40.playwright.cjs <recon|run>   (PW_CHANNEL=chrome, ACC=ADMIN|KTBQ)
const { chromium } = require('C:/Users/thuongtd6/Desktop/FPT/DTNN/evidence/T-287/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');

const FE = process.env.FE_URL || 'http://localhost:4400';
const DIR = __dirname;
const OUT = path.join(DIR, 'anh');
const DL = path.join(DIR, 'download');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(DL, { recursive: true });

const env = {};
for (const line of fs.readFileSync('C:/Users/thuongtd6/AppData/Roaming/aat-runner/rooms/sq_zp4d4gppz48/phong/bi-mat.env', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].trim().replace(/^"|"$/g, '');
}
const ACC = process.env.ACC || 'ADMIN';
const accVars = ACC === 'KTBQ' ? ['DEV_ACC_LUONG_KTBQ_KV2_USER', 'DEV_ACC_LUONG_KTBQ_KV2_PASSWORD'] : ['DTNN_ADMIN_USER', 'DTNN_ADMIN_PASSWORD'];
const USER = env[accVars[0]], PASS = env[accVars[1]];

const KIND = process.env.KIND || 'Quyết định giao chỉ tiêu kế hoạch nhập hàng';
const EXEC_LABEL = process.env.EXEC_LABEL || 'Chưa thực hiện';

const log = (...a) => console.log(new Date().toISOString(), ...a);
const apiLog = [];

function findKey(o, k) {
  if (!o || typeof o !== 'object') return undefined;
  if (k in o) return o[k];
  for (const v of Object.values(o)) { const r = findKey(v, k); if (r !== undefined) return r; }
  return undefined;
}

async function login(page) {
  await page.goto(FE + '/document-management');
  const u = page.locator('input[name="username"], #username').first();
  if (await u.waitFor({ state: 'visible', timeout: 30000 }).then(() => true).catch(() => false)) {
    await u.fill(USER);
    await page.locator('input[name="password"], #password').first().fill(PASS);
    await page.locator('button[type="submit"], #kc-login, input[type="submit"]').first().click();
  }
  await page.waitForURL((url) => url.toString().startsWith(FE), { timeout: 60000 });
  await page.waitForLoadState('networkidle').catch(() => {});
}

function watchApi(page) {
  page.on('response', async (r) => {
    const url = r.url();
    if (!/document-management/i.test(url) || !/\/api\//.test(url)) return;
    const req = r.request();
    let total, size;
    try { const j = await r.json(); total = findKey(j, 'totalElements'); const c = findKey(j, 'content'); size = Array.isArray(c) ? c.length : undefined; } catch { }
    const e = { method: req.method(), url: url.replace(FE, ''), body: req.postData() || '', status: r.status(), totalElements: total, pageRows: size };
    apiLog.push(e);
    log('API', JSON.stringify(e));
  });
}

async function lastSearch(page, sinceIdx) {
  for (let i = 0; i < 60; i++) {
    const hit = apiLog.slice(sinceIdx).reverse().find((e) => e.totalElements !== undefined);
    if (hit) return hit;
    await page.waitForTimeout(500);
  }
  return null;
}

async function info(page) {
  await page.waitForTimeout(800);
  const rows = await page.locator('cdtnn-table tbody tr').count();
  const pag = await page.locator('[class*="paginator"], cmm-paginator, cdtnn-paginator').first().innerText({ timeout: 3000 }).catch(() => '');
  return { rows, paginator: pag.replace(/\s+/g, ' ').trim() };
}

async function openAdvanced(page) {
  if (await page.locator('#filterLoaiVanBan').count()) return;
  await page.locator('cmm-button:has(.pi-filter) button, button:has(.pi-filter)').first().click();
  await page.locator('#filterLoaiVanBan').first().waitFor({ timeout: 10000 });
}

async function pick(page, inputId, label) {
  const host = page.locator(`p-select:has(#${inputId}), #${inputId}`).first();
  await host.click();
  const opt = page.locator('li[role="option"]', { hasText: label }).first();
  await opt.waitFor({ timeout: 10000 });
  await opt.click();
  await page.waitForTimeout(300);
}

async function submitSearch(page) {
  await page.locator('form.document-management-list__filter button[type="submit"]').first().click();
}

const steps = {
  // Bước 4 (bổ sung) — đo đúng cột có tiêu đề "Thao tác" (cột cuối cùng là cột chọn hiển thị cột).
  async frozen(page) {
    const i0 = apiLog.length;
    await page.goto(FE + '/document-management');
    await lastSearch(page, i0);
    await page.waitForTimeout(1000);
    const W = 'cdtnn-table .p-datatable-table-container';
    const measure = () => page.evaluate((W) => {
      const w = document.querySelector(W);
      const ths = Array.from(document.querySelectorAll('cdtnn-table thead tr:first-child th'));
      const idx = ths.findIndex((t) => t.innerText.trim() === 'Thao tác');
      const th = ths[idx];
      const td = document.querySelector(`cdtnn-table tbody tr:first-child td:nth-child(${idx + 1})`);
      const toggle = ths[ths.length - 1];
      const d = (el) => el && ({ text: el.innerText.replace(/\s+/g, ' ').trim().slice(0, 40), cls: el.className, position: getComputedStyle(el).position, right: getComputedStyle(el).right, rectLeft: Math.round(el.getBoundingClientRect().left), rectRight: Math.round(el.getBoundingClientRect().right), frozenAttr: el.getAttribute('alignfrozen') || el.getAttribute('ng-reflect-align-frozen') });
      return { index: idx, totalTh: ths.length, th: d(th), td: d(td), toggleTh: d(toggle), wrap: { scrollLeft: w.scrollLeft, scrollWidth: w.scrollWidth, clientWidth: w.clientWidth, rectRight: Math.round(w.getBoundingClientRect().right) } };
    }, W);
    const r = { scroll0: await measure() };
    await page.evaluate((W) => { const w = document.querySelector(W); w.scrollIntoView({ block: 'start' }); }, W);
    await page.screenshot({ path: path.join(OUT, 'b4a-thao-tac-truoc-cuon.png') });
    await page.evaluate((W) => { const w = document.querySelector(W); w.scrollLeft = Math.floor((w.scrollWidth - w.clientWidth) / 2); }, W);
    await page.waitForTimeout(500);
    r.scrollMid = await measure();
    await page.screenshot({ path: path.join(OUT, 'b4b-thao-tac-cuon-giua.png') });
    await page.evaluate((W) => { const w = document.querySelector(W); w.scrollLeft = w.scrollWidth; }, W);
    await page.waitForTimeout(500);
    r.scrollEnd = await measure();
    await page.screenshot({ path: path.join(OUT, 'b4c-thao-tac-cuon-het.png') });
    log('B4-frozen', JSON.stringify(r));
    fs.writeFileSync(path.join(DIR, 'e2e-frozen.json'), JSON.stringify(r, null, 2), 'utf8');
  },

  async recon(page) {
    const i0 = apiLog.length;
    await page.goto(FE + '/document-management');
    const s = await lastSearch(page, i0);
    log('recon search', JSON.stringify(s), JSON.stringify(await info(page)));
    await openAdvanced(page);
    await page.locator('#filterLoaiVanBan').first().click().catch(() => {});
    await page.waitForTimeout(800);
    const opts = await page.locator('li[role="option"]').allInnerTexts();
    log('LoaiVanBan options', JSON.stringify(opts));
    await page.keyboard.press('Escape');
    const html = await page.locator('document-management-list, .document-management-list').first().evaluate((el) => el.outerHTML.length);
    log('list html length', html);
    await page.screenshot({ path: path.join(OUT, 'recon.png'), fullPage: false });
  },

  async run(page) {
    const res = { acc: accVars[0] };
    // Bước 1a — trước lọc
    let i0 = apiLog.length;
    await page.goto(FE + '/document-management');
    res.before = { api: await lastSearch(page, i0), ui: await info(page) };
    await page.screenshot({ path: path.join(OUT, 'b1a-truoc-loc.png') });
    log('B1a', JSON.stringify(res.before));

    // Bước 1b — lọc Loại văn bản
    await openAdvanced(page);
    await pick(page, 'filterLoaiVanBan', KIND);
    i0 = apiLog.length;
    await submitSearch(page);
    res.kind = { value: KIND, api: await lastSearch(page, i0), ui: await info(page) };
    res.kind.colLoai = await page.locator('cdtnn-table tbody tr').evaluateAll((trs) => trs.length);
    await page.screenshot({ path: path.join(OUT, 'b1b-loc-loai-van-ban.png') });
    log('B1b', JSON.stringify(res.kind));

    // Bước 1c — thêm Trạng thái thực hiện
    await pick(page, 'filterTrangThaiThucHien', EXEC_LABEL);
    i0 = apiLog.length;
    await submitSearch(page);
    res.exec = { value: EXEC_LABEL, api: await lastSearch(page, i0), ui: await info(page) };
    await page.screenshot({ path: path.join(OUT, 'b1c-loc-them-trang-thai-thuc-hien.png') });
    log('B1c', JSON.stringify(res.exec));

    // Bước 2 — Đặt lại
    i0 = apiLog.length;
    await page.locator('[data-filter-reset] button, cmm-button[data-filter-reset] button').first().click();
    res.reset = { api: await lastSearch(page, i0), ui: await info(page) };
    res.reset.loaiText = (await page.locator('p-select:has(#filterLoaiVanBan)').first().innerText().catch(() => '')).trim();
    res.reset.ttthText = (await page.locator('p-select:has(#filterTrangThaiThucHien)').first().innerText().catch(() => '')).trim();
    res.reset.loaiHasValue = await page.locator('p-select:has(#filterLoaiVanBan)').first().evaluate((el) => el.classList.contains('p-inputwrapper-filled')).catch(() => null);
    res.reset.ttthHasValue = await page.locator('p-select:has(#filterTrangThaiThucHien)').first().evaluate((el) => el.classList.contains('p-inputwrapper-filled')).catch(() => null);
    await page.screenshot({ path: path.join(OUT, 'b2-dat-lai.png') });
    log('B2', JSON.stringify(res.reset));

    // Bước 3 — dòng nguồn ke-hoach có icon Tải file cạnh Xem
    await pick(page, 'filterLoaiVanBan', 'Quyết định giao chỉ tiêu kế hoạch nhập hàng');
    i0 = apiLog.length;
    await submitSearch(page);
    await lastSearch(page, i0);
    await page.waitForTimeout(1000);
    const dlBtn = page.locator('cdtnn-table tbody tr').locator('button:has(.pi-download), [aria-label*="Tải file"], [ptooltip*="Tải"]');
    const nDl = await dlBtn.count();
    res.download = { rowsWithDownloadIcon: nDl };
    if (nDl > 0) {
      const btn = dlBtn.first();
      const tr = btn.locator('xpath=ancestor::tr[1]');
      res.download.rowText = (await tr.innerText()).replace(/\s+/g, ' ').slice(0, 300);
      res.download.actionCell = await btn.locator('xpath=ancestor::td[1]').evaluate((td) => Array.from(td.querySelectorAll('button')).map((b) => ({ icon: (b.querySelector('[class*="pi-"]') || {}).className || '', aria: b.getAttribute('aria-label') || '', title: b.getAttribute('title') || '' })));
      await btn.scrollIntoViewIfNeeded();
      await tr.evaluate((el) => { el.style.outline = '3px solid red'; });
      await page.screenshot({ path: path.join(OUT, 'b3-dong-ke-hoach-icon-tai-file.png') });
      const dlP = page.waitForEvent('download', { timeout: 60000 });
      const i1 = apiLog.length;
      await btn.click();
      try {
        const d = await dlP;
        const name = d.suggestedFilename();
        const p = path.join(DL, name);
        await d.saveAs(p);
        res.download.file = { name, bytes: fs.statSync(p).size, path: p };
        const head = fs.readFileSync(p).subarray(0, 5).toString('latin1');
        res.download.file.magic = head;
      } catch (e) { res.download.error = String(e.message).split('\n')[0]; }
      res.download.api = apiLog.slice(i1).map((e) => ({ method: e.method, url: e.url, status: e.status }));
      await page.screenshot({ path: path.join(OUT, 'b3-sau-tai-file.png') });
    }
    log('B3', JSON.stringify(res.download));

    // Bước 4 — cột Thao tác ghim phải
    const frozen = await page.evaluate(() => {
      const ths = Array.from(document.querySelectorAll('cdtnn-table thead th'));
      const th = ths[ths.length - 1];
      const td = document.querySelector('cdtnn-table tbody tr td:last-child');
      const wrap = document.querySelector('cdtnn-table .p-datatable-table-container, cdtnn-table .p-datatable-wrapper');
      const desc = (el) => el && ({ text: el.innerText.trim().slice(0, 40), cls: el.className, position: getComputedStyle(el).position, right: getComputedStyle(el).right, rect: el.getBoundingClientRect().right });
      return { th: desc(th), td: desc(td), wrap: wrap && { cls: wrap.className, scrollWidth: wrap.scrollWidth, clientWidth: wrap.clientWidth, rectRight: wrap.getBoundingClientRect().right } };
    });
    res.frozen = { before: frozen };
    await page.screenshot({ path: path.join(OUT, 'b4a-truoc-cuon-ngang.png') });
    await page.evaluate(() => { const w = document.querySelector('cdtnn-table .p-datatable-table-container, cdtnn-table .p-datatable-wrapper'); if (w) w.scrollLeft = w.scrollWidth; });
    await page.waitForTimeout(500);
    res.frozen.afterScrollEnd = await page.evaluate(() => {
      const w = document.querySelector('cdtnn-table .p-datatable-table-container, cdtnn-table .p-datatable-wrapper');
      const td = document.querySelector('cdtnn-table tbody tr td:last-child');
      return { scrollLeft: w && w.scrollLeft, tdRight: td && td.getBoundingClientRect().right, wrapRight: w && w.getBoundingClientRect().right };
    });
    await page.evaluate(() => { const w = document.querySelector('cdtnn-table .p-datatable-table-container, cdtnn-table .p-datatable-wrapper'); if (w) w.scrollLeft = Math.floor((w.scrollWidth - w.clientWidth) / 2); });
    await page.waitForTimeout(500);
    res.frozen.afterScrollMid = await page.evaluate(() => {
      const w = document.querySelector('cdtnn-table .p-datatable-table-container, cdtnn-table .p-datatable-wrapper');
      const td = document.querySelector('cdtnn-table tbody tr td:last-child');
      return { scrollLeft: w && w.scrollLeft, tdRight: td && td.getBoundingClientRect().right, wrapRight: w && w.getBoundingClientRect().right, tdPosition: td && getComputedStyle(td).position, tdRightCss: td && getComputedStyle(td).right };
    });
    await page.screenshot({ path: path.join(OUT, 'b4b-cuon-ngang-giua.png') });
    log('B4', JSON.stringify(res.frozen));

    fs.writeFileSync(path.join(DIR, 'e2e-result.json'), JSON.stringify(res, null, 2), 'utf8');
  },
};

(async () => {
  const step = process.argv[2] || 'recon';
  if (!USER || !PASS) { console.error('Thiếu biến tài khoản', accVars[0]); process.exit(2); }
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  watchApi(page);
  try {
    await login(page);
    await steps[step](page);
  } catch (e) {
    log('LỖI', String(e.message).split('\n')[0]);
    await page.screenshot({ path: path.join(OUT, `loi-${step}.png`) }).catch(() => {});
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(DIR, `api-${step}.json`), JSON.stringify(apiLog, null, 2), 'utf8');
    await browser.close();
  }
})();
