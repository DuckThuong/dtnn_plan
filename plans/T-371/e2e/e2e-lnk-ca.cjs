'use strict';
/*
 * T-381 / PM-2543 — E2E TẠO LNK Dự thảo MỚI qua UI, các ca E1..E6 (Ghi chú dòng hàng).
 *   node e2e-lnk-ca.cjs <dev|local> <E1|E2|E3|E4|E6> [KEY=VAL ...]   (METHOD, GOODS, ROOT, KHO, TAGSUF)
 * Mặc định: NHAP_DTHAU / LT / QĐ 1313/QĐ-CC-HN (doc 30812, Gạo Tẻ, 2 hợp đồng).
 * Không gọi API ghi trực tiếp: chỉ thao tác UI. KHÔNG in mật khẩu/token.
 */
const { open, fs, path } = require('./lib.cjs');
const argv = process.argv.slice(2);
const kv = Object.fromEntries(argv.filter((a) => a.includes('=')).map((a) => a.split('=')));
const [envName, ca] = argv.filter((a) => !a.includes('='));
const METHOD = kv.METHOD || 'NHAP_DTHAU';
const GOODS = kv.GOODS || 'LT';
const ROOT = kv.ROOT || '30812';
const KHO = kv.KHO || '';
const NOTE = 'GC-T381-';
const C1 = kv.C1 || 'QA1129-QL-LT1-01/HĐMB';
const C2 = kv.C2 || 'QA1129-QL-LT1-02/HĐMB';

(async () => {
  const { browser, page: p, FE } = await open(envName);
  const TAG = envName + '-' + ca + (kv.TAGSUF || '');
  const log = [];
  const push = (o) => log.push({ t: new Date().toISOString(), ...o });
  const shot = (n) => p.screenshot({ path: path.join(__dirname, `${TAG}-${n}.png`), fullPage: true });
  let created = null;
  const isWrite = (r) => /\/config-engine\/api\/business-minutes/.test(r.url()) && ['PUT', 'POST'].includes(r.method()) && !/field-options|render|lookup|check/.test(r.url());
  p.on('request', (r) => {
    if (!isWrite(r)) return;
    let body = r.postData() || '';
    try { const j = JSON.parse(body); body = { docHeaderId: j.docHeaderId, attrs: j.attrs && { CONTRACT_NO: j.attrs.CONTRACT_NO, DECISION_NO: j.attrs.DECISION_NO }, GOODS: j.gridAttrs && j.gridAttrs.GOODS }; } catch (_) { /* giữ */ }
    push({ kind: 'request', method: r.method(), url: r.url().replace(FE, ''), body });
  });
  p.on('response', async (r) => {
    if (!isWrite(r.request())) return;
    try {
      const txt = await r.text();
      const j = JSON.parse(txt);
      const d = j.data || {};
      push({ kind: 'response', status: r.status(), url: r.url().replace(FE, ''), data: { id: d.docHeaderId || d.id, docNo: d.docNo, msg: j.message }, raw: r.status() >= 400 ? txt.slice(0, 600) : undefined });
      if (d.docHeaderId || d.id) created = { id: d.docHeaderId || d.id, docNo: d.docNo };
    } catch (_) { /* */ }
  });
  const pickOpt = async (loc, idx, label) => {
    await loc.scrollIntoViewIfNeeded(); await loc.click({ force: true }); await p.waitForTimeout(1000);
    const opts = p.locator('[role=option]');
    const texts = (await opts.allInnerTexts()).map((x) => x.trim());
    push({ kind: 'options', field: label, n: texts.length, texts: texts.slice(0, 8) });
    if (!texts.length || texts[0] === 'Không có dữ liệu') { await p.keyboard.press('Escape'); return null; }
    let k = Math.min(typeof idx === 'number' ? idx : 0, texts.length - 1);
    if (typeof idx === 'string') { k = texts.indexOf(idx); if (k < 0) throw new Error(label + ': không có lựa chọn ' + idx); }
    await opts.nth(k).click(); await p.waitForTimeout(3500);
    push({ kind: 'step', step: 'chọn ' + label, value: texts[k] });
    return texts[k];
  };
  const grp = (forId) => p.locator(`label[for=${forId}]`).locator('xpath=..').locator('p-select').first();
  const noteLoc = () => p.locator('input[aria-label="Ghi chú"]').first();
  const rowInfo = async () => p.evaluate(() => Array.from(document.querySelectorAll('table tbody tr')).slice(0, 3).map((r) => Array.from(r.querySelectorAll('td')).map((t) => { const i = t.querySelector('input'); return i ? 'INPUT[' + (i.getAttribute('aria-label') || '') + ']=' + i.value : t.innerText.trim().slice(0, 40); }).join(' | ')));
  try {
    await p.goto(`${FE}/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=${GOODS}&method=${METHOD}&treeRoot=${ROOT}`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(9000);
    push({ kind: 'init', url: p.url(), decisionNo: (await grp('DECISION_NO').innerText()).trim() });
    // 1. Hợp đồng (chọn đầu tiên) → sinh dòng hàng
    await pickOpt(grp('CONTRACT_NO'), C1, 'Số hợp đồng');
    push({ kind: 'rows', after: 'chọn HĐ', rows: await rowInfo() });
    // 2. Kho (treeselect)
    await p.locator('p-treeselect').first().scrollIntoViewIfNeeded();
    await p.locator('p-treeselect').first().click({ force: true }); await p.waitForTimeout(1200);
    const leaves = (await p.locator('.p-tree-node-label:visible').allInnerTexts()).map((x) => x.trim());
    push({ kind: 'options', field: 'kho', n: leaves.length, texts: leaves.slice(0, 10) });
    let leaf = p.locator('.p-tree-node-label:visible', { hasText: new RegExp('^\\s*' + (KHO || '[QE].*') ) }).first();
    if (KHO) leaf = p.locator('.p-tree-node-label:visible', { hasText: new RegExp('^\\s*' + KHO + '\\s*$') }).first();
    else leaf = p.locator('[role=treeitem][aria-level="3"] .p-tree-node-label:visible, [role=treeitem][aria-level="2"]:not([aria-expanded]) .p-tree-node-label:visible').first();
    push({ kind: 'step', step: 'chọn kho', value: (await leaf.innerText()).trim() });
    await leaf.click(); await p.waitForTimeout(2500);
    // 2b. Trường bắt buộc: Có giá trị đến hết ngày, Căn cứ
    const grpByText = (t) => p.locator('label', { hasText: t }).first().locator('xpath=..');
    const dt = grpByText('Có giá trị đến hết ngày').locator('input').first();
    await dt.scrollIntoViewIfNeeded(); await dt.click({ force: true }); await dt.pressSequentially('31/12/2026', { delay: 60 }); await p.waitForTimeout(500);
    if (!(await dt.inputValue())) { await p.locator('.p-datepicker-panel td:not(.p-datepicker-other-month) span, .p-datepicker td span').filter({ hasText: /^28$/ }).first().click(); }
    await p.keyboard.press('Escape'); await p.waitForTimeout(500);
    const cc = grpByText('Căn cứ').locator('textarea').first();
    await cc.fill('Căn cứ test T-381'); await cc.blur();
    push({ kind: 'step', step: 'điền bắt buộc', value: 'hạn=' + (await dt.inputValue()) + ' căn cứ=' + (await cc.inputValue()) });
    // 3. Số lượng nếu là input
    const qty = p.locator('table tbody tr:first-child td input:not([aria-label="Ghi chú"])').first();
    if (await qty.count() && !Number(await qty.inputValue())) { await qty.fill('1'); await qty.blur(); await p.waitForTimeout(800); }
    const note = NOTE + ca + '-' + Date.now().toString().slice(-6);

    if (ca === 'E1') {
      await noteLoc().fill(note); await noteLoc().blur();
    } else if (ca === 'E2') {
      await noteLoc().fill(note); await noteLoc().blur();
      const gs = p.locator('table tbody tr:first-child td p-select');
      if (!(await gs.count())) { push({ kind: 'na', ca, why: 'ô Hàng hoá của dòng không phải p-select (tự điền theo hợp đồng) ⇒ không đổi được' }); throw new Error('N/A E2'); }
      await pickOpt(gs.first(), 1, 'Hàng hoá (đổi cùng dòng)');
    } else if (ca === 'E3') {
      await noteLoc().fill(note); await noteLoc().blur();
      push({ kind: 'step', step: 'Ghi chú trước khi đổi HĐ', value: await noteLoc().inputValue() });
      await pickOpt(grp('CONTRACT_NO'), C2, 'Số hợp đồng (đổi)');
      push({ kind: 'rows', after: 'đổi HĐ', rows: await rowInfo() });
      // ghi chú có thể bị xoá do dựng lại dòng — KHÔNG gõ lại, để Lưu đúng trạng thái UI
    } else if (ca === 'E4') {
      await noteLoc().fill(note); await noteLoc().blur();
      const ds = grp('DECISION_NO');
      push({ kind: 'step', step: 'ô Số QĐ', value: await ds.getAttribute('data-p') });
      if ((await ds.getAttribute('data-p') || '').includes('disabled')) { push({ kind: 'na', ca, why: 'ô Số QĐ bị khoá (disabled) khi tạo từ cây tiến trình ⇒ không đổi được' }); throw new Error('N/A E4'); }
      await pickOpt(ds, 1, 'Số QĐ (đổi)');
    } else if (ca === 'E6') {
      await noteLoc().fill(note); // KHÔNG blur
    } else throw new Error('ca lạ ' + ca);

    await p.waitForTimeout(1500);
    const beforeSave = await noteLoc().inputValue().catch(() => '(mất ô)');
    push({ kind: 'step', step: 'Ghi chú ngay trước Lưu (DOM)', value: beforeSave, noted: note });
    await shot('1-truoc-luu');
    await p.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click();
    await p.waitForTimeout(8000);
    await shot('2-sau-luu');
    push({ kind: 'toast', toast: await p.evaluate(() => Array.from(document.querySelectorAll('.p-toast-message, [role=alert]')).map((e) => e.textContent.trim().slice(0, 200))) });
    push({ kind: 'url-sau-luu', url: p.url() });
    const m = p.url().match(/NHAP_HANG_QT\/(\d+)/);
    const id = (m && m[1]) || (created && created.id);
    push({ kind: 'created', id, created });
    if (id) {
      await p.goto(`${FE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=LNK&mode=view&goods=${GOODS}&method=${METHOD}`, { waitUntil: 'domcontentloaded' });
      await p.waitForTimeout(8000);
      await shot('3-xem');
      push({ kind: 'view-row1', cells: await p.evaluate(() => Array.from(document.querySelectorAll('table tbody tr:first-child td')).map((t) => t.textContent.trim())) });
    }
  } catch (e) {
    push({ kind: 'error', msg: e.message.slice(0, 400) });
    await shot('loi').catch(() => {});
  } finally {
    fs.writeFileSync(path.join(__dirname, `log-${TAG}.json`), JSON.stringify(log, null, 2), 'utf8');
    console.log(JSON.stringify(log, null, 1).slice(0, 8000));
    await browser.close();
  }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
