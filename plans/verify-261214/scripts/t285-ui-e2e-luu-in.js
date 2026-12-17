'use strict';
/* T-285 (V83-R03) E2E GIAO DIỆN trên CẤU HÌNH THẬT DEV (script 4194677eb1c4 đã chạy 13:23, không vá phản hồi):
 * FE local :4400 + BE local :8114, phiên SSO thật (t285-ui-login.js).
 * QĐ 04/QĐ-CC-KV3 (37367) → ⊕ BBKK → Nhà kho Vũ Thư (91889) → lưới Kết quả kiểm kê (cột Ngăn/Lô)
 * → Thêm dòng hàng thừa: chọn Tên hàng TRƯỚC Ngăn/Lô → bấm Lưu (create bị CHẶN ở bước này) → kỳ vọng toast thiếu Ngăn/Lô
 * → chọn lô có hàng (Tên hàng lọc đúng mặt hàng) → đổi lô trống (Tên hàng từ Danh mục) → Tổ kiểm kê → Lưu (cho qua create)
 * → Xem văn bản: lưu tệp bản in GET /business-minutes/{id}/render vào thư mục bằng chứng.
 * Chặn mọi request ghi khác. KHÔNG Gửi duyệt. Không in token/mật khẩu.
 * Dùng: node t285-ui-e2e-luu-in.js [thư mục ảnh] */
const fs = require('fs');
const os = require('os');
const path = require('path');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FE = 'http://localhost:4400';
const STATE = path.join(os.tmpdir(), 't285-state-' + (process.env.ACC || 'DEV_ACC_LUONG_QLH_CC3') + '.json');
const GUARD = process.env.GUARD === '1'; // GUARD=1: chỉ kiểm chặn Lưu dòng hàng thừa thiếu Ngăn/Lô (không tạo chứng từ)
const OUT = path.resolve(__dirname, '..', 'T-285', process.argv[2] || (GUARD ? 'ui-D-chan-thieu-ngan-lo' : 'ui-C-cau-hinh-that-luu-in'));
const TREE = '/document-dynamic/menu/NHAP_HANG_QT/37367?docCode=QDNH&mode=view&goods=MUOI&method=NHAP_CLKK_DK';
const WRITE_RE = /(save|create|update|submit|approve|reject|delete|sign|start|finish|import|upload|cancel)/i;
const ALLOW_RE = /(field-options|search|export|render|preview|download|template|token|openid|realms|grid-rows|list|page|find)/i;
const C = { lot: 1, item: 2, uom: 3, price: 4, book: 5, actual: 6, diff: 7 };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1700, height: 1000 }, storageState: STATE, acceptDownloads: true });
  const log = { started: new Date().toISOString(), steps: [], blocked: [], allowedWrites: [], api: [], printFiles: [] };
  let allowCreate = false;
  await ctx.route('**/*', async (r) => {
    const q = r.request(); const m = q.method(); const u = q.url();
    const isWrite = ['PUT', 'PATCH', 'DELETE'].includes(m) || (m === 'POST' && WRITE_RE.test(u) && !ALLOW_RE.test(u));
    if (isWrite) {
      if (allowCreate && m === 'POST' && /\/business-minutes\/create(\?|$)/.test(u)) { log.allowedWrites.push(m + ' ' + u); return r.continue(); }
      log.blocked.push(m + ' ' + u); return r.abort();
    }
    return r.continue();
  });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') console.log('console.error', m.text().slice(0, 200)); });
  let printN = 0;
  page.on('response', async (res) => {
    const u = res.url();
    if (!/business-minutes\/(field-options|grid-rows|create|render|\d+\/render)/.test(u)) return;
    const e = { status: res.status(), method: res.request().method(), url: decodeURIComponent(u.replace(/^https?:\/\/[^/]+/, '')) };
    try {
      const ct = res.headers()['content-type'] || '';
      e.contentType = ct;
      if (/\/render(-preview)?(\?|$)/.test(u) && !/json/.test(ct) && res.status() === 200) {
        const ext = /pdf/.test(ct) ? 'pdf' : /word|officedocument/.test(ct) ? 'docx' : 'bin';
        const f = path.join(OUT, `ban-in-${++printN}.${ext}`);
        fs.writeFileSync(f, await res.body());
        log.printFiles.push({ file: path.basename(f), url: e.url, contentType: ct });
      } else if (/json/.test(ct) && !/render\?code/.test(u)) e.body = (await res.text()).slice(0, 4000);
      if (/field-options\/batch|create/.test(u) && res.request().postData()) e.request = res.request().postData().slice(0, 8000);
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
  const OPT = '.p-select-overlay [role=option], .p-autocomplete-overlay [role=option], .p-multiselect-overlay [role=option]';
  const toasts = async () => (await page.locator('.p-toast-message').allInnerTexts()).map((t) => t.replace(/\s*\n\s*/g, ' | '));
  async function selectInCell(c, pick, name) {
    await c.scrollIntoViewIfNeeded();
    const trigger = c.locator('p-select, .p-select, cmm-select, p-autocomplete').first();
    await (await trigger.count() ? trigger : c).click();
    await page.waitForTimeout(3500);
    const opts = (await page.locator(OPT).allInnerTexts()).map((s) => s.trim());
    if (name) await shot(name);
    if (pick !== undefined) {
      await page.locator(OPT).filter({ hasText: pick }).first().click();
      await page.waitForTimeout(3500);
    } else {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(800);
    }
    return opts;
  }
  async function fillTeam() {
    for (const [who, role] of [['Luong QLH', 'Tổ trưởng'], ['Luong KTBQ CC3', 'Thư ký']]) {
      await T.getByRole('button', { name: 'Thêm dòng' }).click();
      await page.waitForTimeout(2000);
      const i = (await rows(T).count()) - 1;
      await selectInCell(cell(T, i, 1), who);
      await selectInCell(cell(T, i, 3), role);
    }
  }
  const rec = (step, data) => { log.steps.push(Object.assign({ step }, data)); console.log(step, JSON.stringify(data)); };

  let step = 'mo-cay';
  try {
    await page.goto(FE + TREE, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(12000);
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
    const last = (await rows(W).count()) - 1;
    rec(step, { rows: await gridText(W) });

    step = 'ten-hang-chua-chon-lo';
    const itemBefore = await selectInCell(cell(W, last, C.item), undefined, '03-ten-hang-chua-chon-lo');
    rec(step, { options: itemBefore.length, sample: itemBefore });
    if (itemBefore.length) await selectInCell(cell(W, last, C.item), itemBefore[0].split(' — ')[0]);
    const act0 = cell(W, last, C.actual).locator('input').first();
    if (await act0.count()) { await act0.click(); await act0.fill('150'); await act0.press('Tab'); await page.waitForTimeout(2500); }
    rec(step + '-da-chon', { rows: await gridText(W) });

    if (GUARD) {
      // Ca riêng: Tổ kiểm kê hợp lệ trước để kiểm tra Ngăn/Lô theo dòng là lỗi DUY NHẤT còn lại; create vẫn bị chặn ở route.
      step = 'to-kiem-ke-truoc';
      await fillTeam();
      rec(step, { team: await gridText(T) });
    }
    step = 'luu-thieu-ngan-lo';
    await page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click();
    await page.waitForTimeout(2500);
    rec(step, { toast: await toasts(), blockedSoFar: log.blocked, url: decodeURIComponent(page.url()) });
    await shot('04-luu-thieu-ngan-lo-bi-chan');
    if (GUARD) return;
    await page.waitForTimeout(4000);

    step = 'chon-lo-co-hang';
    const lots = await selectInCell(cell(W, last, C.lot), /VT\.N_Lô$/, '05-danh-sach-ngan-lo');
    rec(step, { lotOptions: lots, rowsAfterPick: await gridText(W) });
    const itemLot = await selectInCell(cell(W, last, C.item), undefined, '06-ten-hang-lo-co-hang');
    rec(step + '-ten-hang', { options: itemLot });

    step = 'doi-lo-trong';
    await selectInCell(cell(W, last, C.lot), /VT\.N_Lô 4/);
    rec(step, { rows: await gridText(W) });
    const itemEmpty = await selectInCell(cell(W, last, C.item), undefined, '07-ten-hang-lo-trong');
    rec(step + '-ten-hang', { options: itemEmpty.length, sample: itemEmpty });
    if (itemEmpty.length) await selectInCell(cell(W, last, C.item), itemEmpty[0].split(' — ')[0]);
    const act = cell(W, last, C.actual).locator('input').first();
    if (await act.count()) { await act.click(); await act.fill('150'); await act.press('Tab'); await page.waitForTimeout(3000); }
    rec('dong-thua-da-chon', { rows: await gridText(W) });
    await shot('08-dong-thua-da-chon', W);

    step = 'to-kiem-ke';
    await fillTeam();
    rec(step, { team: await gridText(T) });

    step = 'luu';
    allowCreate = true;
    await page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click();
    await page.waitForTimeout(10000);
    allowCreate = false;
    rec(step, { toast: await toasts(), url: decodeURIComponent(page.url()) });
    await shot('09-sau-luu');
    await page.waitForTimeout(3000);
    rec('luoi-sau-luu', { rows: await gridText(W) });
    await shot('10-luoi-sau-luu', W);

    step = 'xem-van-ban';
    await page.getByRole('button', { name: /Xem văn bản|Xem trước/ }).first().click();
    await page.waitForTimeout(15000);
    rec(step, { printFiles: log.printFiles });
    await shot('11-ban-in-xem-van-ban');
  } catch (e) {
    rec('LOI', { at: step, error: e.message.slice(0, 500) });
    await shot('loi-' + step).catch(() => {});
  } finally {
    fs.writeFileSync(path.join(OUT, 'log.json'), JSON.stringify(log, null, 2), 'utf8');
    console.log('chặn ghi:', log.blocked.length, '| ghi cho qua:', JSON.stringify(log.allowedWrites), '| bản in:', JSON.stringify(log.printFiles));
    await browser.close();
  }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
