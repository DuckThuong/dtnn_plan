'use strict';
/* Lỗi tester "click NHVK rồi click PNK không gọi lại lấy id" — luong_chicuc3, CHỈ ĐỌC (pwh chặn ghi).
 * Ghi URL + danh sách XHR /api/ sau từng thao tác. Kịch bản: T1 đúng bước tester (menu → Vật tư → ĐCNB → QĐ 390 → nhánh 15 → node 5 → node 4.1),
 * T2 mở thẳng URL cũ của tester (treeRoot=37784) rồi bấm PNK, T3 mở NHVK từ danh sách rồi bấm PNK (cả trước và sau khi bấm node 5). */
const fs = require('fs'); const path = require('path');
const { open, WEB } = require('./pwh.js');
const OUT = path.resolve(__dirname, '..', 'tester-nhvk-pnk');
fs.mkdirSync(OUT, { recursive: true });
const PNK = 'PNK/0008/2026/CC-KV3';
const only = process.argv[2];

(async () => {
  const s = await open({ userKey: 'DEV_ACC_LUONG_CHICUC3_USER', passKey: 'DEV_ACC_LUONG_CHICUC3_PASSWORD', outDir: OUT });
  const { page } = s;
  const log = [];
  let xhr = [];
  page.on('request', (q) => {
    const u = q.url();
    if (u.startsWith(WEB + '/') && /\/api\//.test(u) && ['xhr', 'fetch'].includes(q.resourceType())) xhr.push(q.method() + ' ' + decodeURIComponent(u.slice(WEB.length)));
  });
  const tree = () => page.locator('cdtnn-process-tree-panel');
  async function step(name, fn, wait = 8000) {
    xhr = [];
    try { await fn(); } catch (e) { log.push({ step: name, error: e.message }); }
    await page.waitForTimeout(wait);
    const body = await page.evaluate(() => document.body.innerText);
    const title = (body.match(/(Phiếu nhập kho|Nhập hàng vào kho|Quyết định[^\n]*|QĐ[^\n]*)\n/) || [])[1] || null;
    const entry = { step: name, url: decodeURIComponent(page.url()), xhr: [...new Set(xhr)], xhrCo37726: xhr.filter((x) => /37726/.test(x)), hienPNK0008: body.includes(PNK), soPhieuTrenForm: null, title };
    entry.soPhieuTrenForm = await page.locator('input').evaluateAll((els) => els.map((e) => e.value).filter((v) => /^PNK\//.test(v)).slice(0, 3));
    log.push(entry);
    await page.screenshot({ path: path.join(OUT, name + '.png') });
    console.log(name, '→', entry.url, '| xhr37726=', entry.xhrCo37726.length, '| form=', entry.soPhieuTrenForm.join(','));
  }
  async function clickPnkInTree() {
    if (!(await tree().getByText(PNK).count())) { await tree().getByText('Phiếu nhập kho', { exact: true }).first().click(); await page.waitForTimeout(3000); }
    await tree().getByText(PNK).first().click();
  }
  try {
    if (!only || only === 'T1') {
      await step('T1-1-menu-VT-DCNB', async () => {
        await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(5000);
        await page.getByText('Quản lý nhập hàng', { exact: true }).first().click(); await page.waitForTimeout(6000);
        await page.getByText('Vật tư', { exact: true }).first().click(); await page.waitForTimeout(3000);
        await page.getByText('Điều chuyển nội bộ', { exact: true }).first().click();
      }, 8000);
      await step('T1-2-mo-QD-390', async () => { await page.getByText('390/QĐ-CDTNN', { exact: true }).first().click(); }, 12000);
      await step('T1-3-nhanh-15', async () => { await tree().getByText('(15/QĐ-CC-KV3)').first().click(); }, 9000);
      await step('T1-4-node-5-NHVK', async () => { await tree().getByText('Nhập hàng vào kho', { exact: true }).first().click(); }, 9000);
      await step('T1-5-node-4.1-PNK0008', clickPnkInTree, 9000);
      await step('T1-6-F5', async () => { await page.reload({ waitUntil: 'domcontentloaded' }); }, 14000);
    }
    if (!only || only === 'T2') {
      await step('T2-1-mo-URL-cu-tester', async () => {
        await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=NHVK&treeNode=chi-cuc-1-sp_NHVK&goods=VT&method=NHAP_DCNB&treeRoot=37784', { waitUntil: 'domcontentloaded' });
      }, 14000);
      await step('T2-2-bam-PNK0008', clickPnkInTree, 9000);
      await step('T2-3-F5', async () => { await page.reload({ waitUntil: 'domcontentloaded' }); }, 14000);
    }
    if (!only || only === 'T3') {
      await step('T3-1-danh-sach-NHVK', async () => {
        await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT?goods=VT&method=NHAP_DCNB&tab=sp_NHVK', { waitUntil: 'domcontentloaded' });
      }, 10000);
      await step('T3-2-xem-NHVK-dong-PNK0008', async () => {
        await page.locator('tbody tr', { hasText: PNK }).first().locator('button[aria-label="Xem"]').click();
      }, 12000);
      await step('T3-3-bam-PNK0008', clickPnkInTree, 9000);
      await step('T3-4-node-5-NHVK', async () => { await tree().getByText('Nhập hàng vào kho', { exact: true }).first().click(); }, 9000);
      await step('T3-5-bam-PNK0008-lan-2', clickPnkInTree, 9000);
    }
  } catch (e) { log.push({ error: e.message }); }
  finally {
    fs.writeFileSync(path.join(OUT, 'log' + (only ? '-' + only : '') + '.json'), JSON.stringify({ steps: log, blocked: s.blocked }, null, 2), 'utf8');
    console.log('BLOCKED', JSON.stringify(s.blocked));
    await s.close();
  }
})();
