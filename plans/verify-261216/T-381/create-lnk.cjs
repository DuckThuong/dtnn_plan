'use strict';
/*
 * T-381 / PM-2543 B2b — TẠO mới 1 LNK Dự thảo bằng UI (không gọi API ghi trực tiếp) dưới chuỗi QĐ có sẵn, rồi gõ Ghi chú dòng 1 + Lưu (ca E1 baseline).
 *   node create-lnk.cjs <dev|local> <treeRoot=36097> <ghi chú> [goods=LT] [method=NHAP_DCNB]
 * Ghi log-<env>-create.json (request/response, không mật khẩu/token) + ảnh.
 */
const fs = require('fs');
const path = require('path');
const { open } = require('./lib.cjs');

async function pickFirst(page, sel, label, log) {
  await sel.click();
  await page.waitForTimeout(900);
  const opts = page.locator('[role=option], .p-select-option');
  const n = await opts.count();
  const texts = await opts.evaluateAll((os) => os.map((o) => o.textContent.trim().slice(0, 60)).slice(0, 8));
  log({ kind: 'options', field: label, n, texts });
  if (n > 0) { await opts.first().click(); await page.waitForTimeout(1200); }
  else await page.keyboard.press('Escape');
  return n;
}

(async () => {
  const [envName, root = '36097', note = 'E1-baseline', goods = 'LT', method = 'NHAP_DCNB'] = process.argv.slice(2);
  const { browser, page, FE, log, push } = await open(envName);
  page.setDefaultTimeout(10000);
  try {
    await page.goto(`${FE}/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=${goods}&method=${method}&treeRoot=${root}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(8000);
    // Căn cứ
    await page.locator('textarea').first().fill('T-381 E2E PM-2543');
    // các p-select còn "-- Chọn --" ở đầu form (Đơn vị/vị trí lưu kho …)
    const total = await page.locator('p-select').count();
    for (let i = 0; i < total; i++) {
      const txt = (await page.locator('p-select').nth(i).textContent()).trim();
      const inTable = await page.locator('p-select').nth(i).evaluate((e) => !!e.closest('table'));
      if (!inTable && /^(-- Chọn --|Chọn )/.test(txt)) await pickFirst(page, page.locator('p-select').nth(i), 'header#' + i, (o) => push(o));
    }
    await page.locator('button', { hasText: /Thêm dòng/ }).first().click();
    await page.waitForTimeout(1500);
    // Đơn vị/vị trí lưu kho (p-treeselect): thử lần lượt từng kho lá cho tới khi cột Hàng hoá có lựa chọn
    const rowSel = page.locator('table tbody tr:first-child p-select');
    let khoOk = false;
    const khoMax = Number(process.env.KHO_MAX || 2); // thử các nút cây theo thứ tự: 1 = Điểm kho Phúc Lý, 2 = Nhà kho muối …
    for (let k = 1; k <= khoMax && !khoOk; k++) {
      await page.locator('p-treeselect').first().click();
      await page.waitForTimeout(1500);
      const leaves = page.locator('[role=treeitem]');
      if (k >= (await leaves.count())) { await page.keyboard.press('Escape'); break; }
      const name = (await leaves.nth(k).textContent()).trim().slice(0, 50);
      await leaves.nth(k).locator('.p-tree-node-content, .p-tree-node-label, span').first().click();
      await page.waitForTimeout(5000);
      await page.keyboard.press('Escape');
      await rowSel.first().click();
      await page.waitForTimeout(3000);
      const texts = await page.locator('[role=option], .p-select-option').evaluateAll((os) => os.map((o) => o.textContent.trim().slice(0, 70)).slice(0, 6));
      push({ kind: 'kho-thử', k, name, goodsOptions: texts });
      if (texts.length && !/Không có dữ liệu/.test(texts[0])) { khoOk = true; await page.locator('[role=option], .p-select-option').first().click(); await page.waitForTimeout(1500); }
      else await page.keyboard.press('Escape');
    }
    push({ kind: 'kho-chọn-được', khoOk });
    const nSel = await rowSel.count();
    for (let i = 1; i < nSel; i++) await pickFirst(page, rowSel.nth(i), 'row1-select#' + i, (o) => push(o));
    const qty = page.locator('table tbody tr:first-child input:not([aria-label])').first();
    await qty.fill('100'); await qty.blur();
    const noteInput = page.locator('input[aria-label="Ghi chú"]').first();
    await noteInput.fill(note); await noteInput.blur();
    push({ kind: 'step', step: 'Ghi chú trước Lưu', value: await noteInput.inputValue() });
    push({ kind: 'row1', cells: await page.evaluate(() => Array.from(document.querySelectorAll('table tbody tr:first-child td')).map((t) => t.textContent.trim().slice(0, 40))) });
    await page.screenshot({ path: path.join(__dirname, `ui-1-create-typed-${envName}.png`), fullPage: true });
    await page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click();
    await page.waitForTimeout(7000);
    push({ kind: 'toast', toast: await page.evaluate(() => Array.from(document.querySelectorAll('.p-toast-message, [role=alert], .p-message')).map((e) => e.textContent.trim().slice(0, 200))) });
    push({ kind: 'url-after-save', url: page.url().replace(FE, '') });
    await page.screenshot({ path: path.join(__dirname, `ui-2-create-saved-${envName}.png`), fullPage: true });
  } finally {
    fs.writeFileSync(path.join(__dirname, `log-${envName}-create.json`), JSON.stringify(log, null, 2), 'utf8');
    console.log(JSON.stringify(log.filter((x) => x.kind !== 'options' || true), null, 1).slice(0, 6000));
    await browser.close();
  }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
