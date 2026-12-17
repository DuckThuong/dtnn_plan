'use strict';
/*
 * T-381 / PM-2543 — E2E CHỈNH SỬA LNK Dự thảo ĐÃ LƯU qua UI (Ghi chú dòng hàng).
 *   node e2e-lnk-edit.cjs <dev|local> <E7|E8|E9|PROBE> <docId> [KEY=VAL ...]   (C2=<số HĐ mới>, DEC=<số giảm SL>)
 *   E7 = Chỉnh sửa → gõ Ghi chú mới → Lưu → Xem
 *   E8 = Chỉnh sửa → gõ Ghi chú mới → giảm Số lượng dòng 1 → Lưu → Xem
 *   E9 = Chỉnh sửa → gõ Ghi chú → đổi Số hợp đồng → Lưu → Xem (N/A nếu ô khoá)
 * KHÔNG bấm "Lưu và gửi trình". KHÔNG in mật khẩu/token.
 */
const { open, fs, path } = require('./lib.cjs');
const argv = process.argv.slice(2);
const kv = Object.fromEntries(argv.filter((a) => a.includes('=')).map((a) => a.split('=')));
const [envName, ca, docId] = argv.filter((a) => !a.includes('='));
const DEC = Number(kv.DEC || 1);

(async () => {
  const { browser, page: p, FE } = await open(envName);
  const TAG = `${envName}-${kv.TAG || ca}-${docId}`; // T-371: TAG=E3R|E9R (chạy lại sau 05), PFX=GC-T371
  const log = [];
  const push = (o) => log.push({ t: new Date().toISOString(), ...o });
  const shot = (n) => p.screenshot({ path: path.join(__dirname, `${TAG}-${n}.png`), fullPage: true });
  const isWrite = (r) => /\/config-engine\/api\/business-minutes/.test(r.url()) && ['PUT', 'POST', 'PATCH'].includes(r.method()) && !/field-options|render|lookup|check/.test(r.url());
  p.on('request', (r) => {
    if (!isWrite(r)) return;
    let body = r.postData() || '';
    try { const j = JSON.parse(body); body = { docHeaderId: j.docHeaderId, attrs: j.attrs && { CONTRACT_NO: j.attrs.CONTRACT_NO, DECISION_NO: j.attrs.DECISION_NO }, GOODS: j.gridAttrs && j.gridAttrs.GOODS }; } catch (_) { /* giữ */ }
    push({ kind: 'request', method: r.method(), url: r.url().replace(FE, ''), body });
  });
  p.on('response', async (r) => {
    if (!isWrite(r.request())) return;
    try { const txt = await r.text(); push({ kind: 'response', status: r.status(), url: r.url().replace(FE, ''), raw: r.status() >= 400 ? txt.slice(0, 600) : txt.slice(0, 120) }); } catch (_) { /* */ }
  });
  const grp = (forId) => p.locator(`label[for=${forId}]`).locator('xpath=..').locator('p-select').first();
  const noteLoc = () => p.locator('input[aria-label="Ghi chú"]').first();
  const rowInfo = async () => p.evaluate(() => Array.from(document.querySelectorAll('table tbody tr')).slice(0, 3).map((r) => Array.from(r.querySelectorAll('td')).map((t) => { const i = t.querySelector('input'); return i ? 'INPUT[' + (i.getAttribute('aria-label') || '') + (i.disabled ? ',disabled' : '') + ']=' + i.value : t.innerText.trim().slice(0, 40); }).join(' | ')));
  const pickOpt = async (loc, label, want) => {
    await loc.evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(500);
    const opts = p.locator('[role=option]');
    let texts = [];
    for (let i = 0; i < 4 && !texts.length; i++) {
      await loc.click({ force: true }); await p.waitForTimeout(3000);
      texts = (await opts.allInnerTexts()).map((x) => x.trim());
      if (!texts.length) { await shot('probe-opts-' + i); await p.keyboard.press('Escape'); await p.waitForTimeout(1500); }
    }
    push({ kind: 'options', field: label, n: texts.length, texts: texts.slice(0, 10) });
    const k = want ? texts.findIndex((x) => x.startsWith(want)) : texts.findIndex((_, i) => i > 0);
    if (k < 0) { await p.keyboard.press('Escape'); return null; }
    await opts.nth(k).click(); await p.waitForTimeout(3500);
    return texts[k];
  };
  try {
    await p.goto(`${FE}/document-dynamic/menu/NHAP_HANG_QT/${docId}?docCode=LNK&mode=view&goods=LT&method=NHAP_DTHAU`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(8000);
    push({ kind: 'view-truoc', rows: await rowInfo(), cells: await p.evaluate(() => Array.from(document.querySelectorAll('table tbody tr:first-child td')).map((t) => t.textContent.trim())) });
    await p.locator('button').filter({ hasText: /^\s*Chỉnh sửa\s*$/ }).first().click();
    await p.waitForTimeout(8000);
    push({ kind: 'edit-mo', url: p.url(), rows: await rowInfo(), hd: (await grp('CONTRACT_NO').innerText().catch(() => '?')).trim(), hdDisabled: await grp('CONTRACT_NO').getAttribute('data-p').catch(() => null), buttons: await p.locator('button:visible').allInnerTexts().then((a) => a.filter((x) => x.trim())) });
    await shot('0-edit-mo');
    if (ca === 'PROBE') throw new Error('PROBE xong');
    const note = `${kv.PFX || 'GC-T381'}-${kv.TAG || ca}-${Date.now().toString().slice(-6)}`;
    push({ kind: 'step', step: 'Ghi chú cũ (DOM)', value: await noteLoc().inputValue() });
    await noteLoc().fill(note); await noteLoc().blur();
    if (ca === 'E8') {
      const qty = p.locator('table tbody tr:first-child td input:not([aria-label="Ghi chú"])').first();
      if (!(await qty.count()) || await qty.isDisabled()) { push({ kind: 'na', ca, why: 'ô Số lượng không sửa được' }); throw new Error('N/A E8'); }
      const old = await qty.inputValue();
      const n = Number(old.replace(/[^\d]/g, ''));
      await qty.fill(String(n - DEC)); await qty.blur(); await p.waitForTimeout(1200);
      push({ kind: 'step', step: 'đổi Số lượng', old, now: await qty.inputValue() });
    } else if (ca === 'E9') {
      const ds = await grp('CONTRACT_NO').getAttribute('data-p');
      push({ kind: 'step', step: 'ô Số HĐ', value: ds });
      if ((ds || '').includes('disabled')) { push({ kind: 'na', ca, why: 'ô Số hợp đồng bị khoá (disabled) ở chế độ sửa' }); throw new Error('N/A E9'); }
      const r = await pickOpt(grp('CONTRACT_NO'), 'Số hợp đồng (đổi)', kv.C2);
      if (!r) { push({ kind: 'na', ca, why: 'không chọn được HĐ khác' }); throw new Error('N/A E9'); }
      push({ kind: 'rows', after: 'đổi HĐ', rows: await rowInfo(), note: await noteLoc().inputValue().catch(() => '(mất ô)') });
    }
    await p.waitForTimeout(1500);
    const beforeSave = await noteLoc().inputValue().catch(() => '(mất ô)');
    push({ kind: 'step', step: 'Ghi chú ngay trước Lưu (DOM)', value: beforeSave, noted: note });
    await shot('1-truoc-luu');
    await p.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click();
    await p.waitForTimeout(8000);
    await shot('2-sau-luu');
    push({ kind: 'toast', toast: await p.evaluate(() => Array.from(document.querySelectorAll('.p-toast-message, [role=alert]')).map((e) => e.textContent.trim().slice(0, 200))), url: p.url() });
    await p.goto(`${FE}/document-dynamic/menu/NHAP_HANG_QT/${docId}?docCode=LNK&mode=view&goods=LT&method=NHAP_DTHAU`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(8000);
    await shot('3-xem');
    push({ kind: 'view-sau', cells: await p.evaluate(() => Array.from(document.querySelectorAll('table tbody tr:first-child td')).map((t) => t.textContent.trim())) });
  } catch (e) {
    push({ kind: 'error', msg: e.message.slice(0, 400) });
    await shot('loi').catch(() => {});
  } finally {
    fs.writeFileSync(path.join(__dirname, `log-${TAG}.json`), JSON.stringify(log, null, 2), 'utf8');
    console.log(JSON.stringify(log, null, 1).slice(0, 9000));
    await browser.close();
  }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });

