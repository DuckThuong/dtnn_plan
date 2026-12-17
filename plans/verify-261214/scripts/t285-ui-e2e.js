'use strict';
/* T-285 (V83-R03) E2E GIAO DIỆN: FE local :4400 + BE local :8114, đăng nhập SSO thật (phiên lưu bởi t285-ui-login.js).
 * QĐ 04/QĐ-CC-KV3 (37367) → ⊕ Biên bản kiểm kê → chọn Nhà kho Vũ Thư (91889) → lưới Kết quả kiểm kê có cột Ngăn/Lô từng dòng
 * → Thêm dòng hàng thừa: chọn Ngăn/Lô, Tên hàng lọc theo lô → (PHASE=save) Lưu Dự thảo → Xem văn bản (bản in).
 * Chặn mọi request ghi, trừ POST /business-minutes/create khi PHASE=save. KHÔNG Gửi duyệt. Không in token/mật khẩu.
 * SIM=1: vá dependsOn trong phản hồi render BBKK (COMPARTMENT_ID?/LOT_ID?) để mô phỏng bản sửa cấu hình.
 * Dùng: node t285-ui-e2e.js [form|save] [thư mục ảnh] */
const fs = require('fs');
const os = require('os');
const path = require('path');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FE = 'http://localhost:4400';
const STATE = path.join(os.tmpdir(), 't285-state-' + (process.env.ACC || 'DEV_ACC_LUONG_QLH_CC3') + '.json');
const PHASE = process.argv[2] || 'form';
const OUT = path.resolve(__dirname, '..', 'T-285', process.argv[3] || 'ui');
const TREE = '/document-dynamic/menu/NHAP_HANG_QT/37367?docCode=QDNH&mode=view&goods=MUOI&method=NHAP_CLKK_DK';
const SIM = process.env.SIM === '1';
const WRITE_RE = /(save|create|update|submit|approve|reject|delete|sign|start|finish|import|upload|cancel)/i;
const ALLOW_RE = /(field-options|search|export|render|preview|download|template|token|openid|realms|grid-rows|list|page|find)/i;
const OPT_PARENTS = ['COMPARTMENT_ID', 'LOT_ID']; // đúng như data-261215-bbkk-ngan-lo-cha-tuy-chon.sql
const SIM_FIELDS = ['ROW_LOT_ID', 'STOCKTAKE_ITEM_KEY', 'BOOK_QTY'];
const C = { lot: 1, item: 2, uom: 3, price: 4, book: 5, actual: 6, diff: 7 };

function patchDepends(node, hits) {
  if (Array.isArray(node)) { node.forEach((x) => patchDepends(x, hits)); return; }
  if (!node || typeof node !== 'object') return;
  if (SIM_FIELDS.includes(node.fieldKey) && typeof node.dependsOn === 'string') {
    const before = node.dependsOn;
    node.dependsOn = before.split(',').map((k) => (OPT_PARENTS.includes(k.trim()) ? k.trim() + '?' : k)).join(',');
    hits.push(node.fieldKey + ': ' + before + ' → ' + node.dependsOn);
  }
  Object.values(node).forEach((v) => patchDepends(v, hits));
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1700, height: 1000 }, storageState: STATE, acceptDownloads: true });
  const log = { phase: PHASE, sim: SIM, simPatched: [], steps: [], blocked: [], allowedWrites: [], api: [] };
  await ctx.route('**/*', async (r) => {
    const q = r.request(); const m = q.method(); const u = q.url();
    const isWrite = ['PUT', 'PATCH', 'DELETE'].includes(m) || (m === 'POST' && WRITE_RE.test(u) && !ALLOW_RE.test(u));
    if (isWrite) {
      if (PHASE === 'save' && m === 'POST' && /\/business-minutes\/create(\?|$)/.test(u)) { log.allowedWrites.push(m + ' ' + u); return r.continue(); }
      log.blocked.push(m + ' ' + u); return r.abort();
    }
    if (SIM && m === 'GET' && /business-minutes\/render\?code=BBKK/.test(u)) {
      const res = await r.fetch();
      const j = await res.json();
      patchDepends(j, log.simPatched);
      return r.fulfill({ response: res, body: JSON.stringify(j) });
    }
    return r.continue();
  });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') console.log('console.error', m.text().slice(0, 200)); });
  page.on('response', async (res) => {
    const u = res.url();
    if (!/business-minutes\/(field-options|grid-rows|create|preview|print|export)|render/.test(u)) return;
    const e = { status: res.status(), method: res.request().method(), url: decodeURIComponent(u.replace(/^https?:\/\/[^/]+/, '')) };
    try {
      const ct = res.headers()['content-type'] || '';
      if (/json/.test(ct) && !/render\?/.test(u)) e.body = (await res.text()).slice(0, 4000);
      else e.contentType = ct;
      if (/field-options\/batch|create/.test(u) && res.request().postData()) e.request = res.request().postData().slice(0, 6000);
    } catch (_) { /* */ }
    log.api.push(e);
  });

  const W = page.locator('[data-grid-key="STOCKTAKE_RESULT"]');
  const T = page.locator('[data-grid-key="STOCKTAKE_TEAM"]');
  const rows = (g) => g.locator('tbody tr');
  const cell = (g, i, j) => rows(g).nth(i).locator('td').nth(j);
  const shot = async (name, el) => {
    if (el) { await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: path.join(OUT, name + '.png') }); } else await page.screenshot({ path: path.join(OUT, name + '.png') });
    console.log('ảnh', name);
  };
  const gridText = async (g) => (await rows(g).allInnerTexts()).map((t) => t.replace(/\s*\n\s*/g, ' | ').trim());
  const overlayOptions = async () => page.locator('.p-select-overlay [role=option], .p-autocomplete-overlay [role=option], .p-multiselect-overlay [role=option]').allInnerTexts();
  /** Mở ô SELECT trong lưới, trả danh sách lựa chọn; `pick` (chuỗi/regex) thì chọn luôn. */
  async function selectInCell(c, pick, name) {
    await c.scrollIntoViewIfNeeded();
    const trigger = c.locator('p-select, .p-select, cmm-select, p-autocomplete').first();
    await (await trigger.count() ? trigger : c).click();
    await page.waitForTimeout(2500);
    const opts = (await overlayOptions()).map((s) => s.trim());
    if (name) await shot(name);
    if (pick !== undefined) {
      const o = page.locator('.p-select-overlay [role=option], .p-autocomplete-overlay [role=option]').filter({ hasText: pick }).first();
      await o.click();
      await page.waitForTimeout(3000);
    } else {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(800);
    }
    return opts;
  }
  const rec = (step, data) => { log.steps.push(Object.assign({ step }, data)); console.log(step, JSON.stringify(data)); };

  let step = 'mo-cay';
  try {
    await page.goto(FE + TREE, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(10000);
    step = 'them-bbkk';
    await page.locator('.wf-tree-addicon').first().click();
    await page.waitForTimeout(8000);
    step = 'chon-vi-tri';
    await page.getByText('Chọn Đơn vị/vị trí lưu kho').first().click();
    await page.waitForTimeout(1500);
    await page.getByPlaceholder('Tìm điểm kho, nhà kho, ngăn/lô').fill('Nhà kho Vũ Thư');
    await page.waitForTimeout(2500);
    await page.getByText(/Nhà kho Vũ Thư/).last().click();
    await page.waitForTimeout(10000);
    await shot('01-dau-form-nha-kho');
    step = 'luoi-dong-nap';
    rec(step, { header: await W.locator('thead th').allInnerTexts(), rows: await gridText(W) });
    await shot('02-luoi-dong-nap-ngan-lo', W);

    step = 'them-dong-thua';
    await W.getByRole('button', { name: 'Thêm dòng' }).click();
    await page.waitForTimeout(3000);
    const n = await rows(W).count();
    const last = n - 1;
    rec(step, { rowCount: n, rows: await gridText(W) });
    step = 'ten-hang-truoc-khi-chon-lo';
    const itemBefore = await selectInCell(cell(W, last, C.item), undefined, '03-ten-hang-chua-chon-lo');
    rec(step, { options: itemBefore.length, sample: itemBefore.slice(0, 8) });
    step = 'chon-ngan-lo';
    const lots = await selectInCell(cell(W, last, C.lot), /VT\.N_Lô$/, '04-danh-sach-ngan-lo');
    rec(step, { lotOptions: lots });
    step = 'ten-hang-lo-co-hang-91891';
    const itemLot = await selectInCell(cell(W, last, C.item), undefined, '05-ten-hang-lo-co-hang');
    rec(step, { options: itemLot });
    step = 'doi-lo-trong-92274';
    await selectInCell(cell(W, last, C.lot), /VT\.N_Lô 4/);
    const itemEmpty = await selectInCell(cell(W, last, C.item), undefined, '06-ten-hang-lo-trong');
    rec(step, { options: itemEmpty.length, sample: itemEmpty.slice(0, 10), rows: await gridText(W) });
    step = 'chon-ten-hang-lo-trong';
    if (itemEmpty.length) await selectInCell(cell(W, last, C.item), itemEmpty[0].split(' — ')[0]);
    const act = cell(W, last, C.actual).locator('input').first();
    if (await act.count()) { await act.click(); await act.fill('150'); await act.press('Tab'); await page.waitForTimeout(3000); }
    rec(step, { rows: await gridText(W) });
    await shot('07-dong-thua-da-chon', W);

    if (PHASE === 'save') {
      step = 'to-kiem-ke';
      for (const [who, role] of [['Luong QLH', 'Tổ trưởng'], ['Luong KTBQ CC3', 'Thư ký']]) {
        await T.getByRole('button', { name: 'Thêm dòng' }).click();
        await page.waitForTimeout(2000);
        const i = (await rows(T).count()) - 1;
        await selectInCell(cell(T, i, 1), who);
        await selectInCell(cell(T, i, 3), role);
      }
      rec(step, { team: await gridText(T) });
      step = 'luu';
      await page.getByRole('button', { name: 'Lưu', exact: true }).click();
      await page.waitForTimeout(9000);
      const toast = await page.locator('.p-toast-message, .p-toast-detail, .p-toast-summary').allInnerTexts();
      rec(step, { toast, url: decodeURIComponent(page.url()) });
      await shot('08-sau-luu');
      step = 'xem-sau-luu';
      await page.waitForTimeout(4000);
      rec(step, { rows: await gridText(W) });
      await shot('09-luoi-sau-luu', W);
    }
  } catch (e) {
    rec('LOI', { at: step, error: e.message.slice(0, 500) });
    await shot('loi-' + step).catch(() => {});
  } finally {
    fs.writeFileSync(path.join(OUT, 'log-' + PHASE + '.json'), JSON.stringify(log, null, 2), 'utf8');
    console.log('SIM vá:', JSON.stringify(log.simPatched));
    console.log('chặn ghi:', log.blocked.length, '| ghi cho qua:', JSON.stringify(log.allowedWrites));
    await browser.close();
  }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
