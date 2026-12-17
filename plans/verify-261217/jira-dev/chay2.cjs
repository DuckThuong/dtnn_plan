'use strict';
const { open, fs, path } = require('./lib.cjs');
const out = { nut: {} };
(async () => {
  const { browser, page: p, FE } = await open('dev', 'DTNN_ADMIN');
  let tok = null; p.on('request', (q) => { const h = q.headers().authorization; if (h && /^Bearer eyJ/.test(h) && q.url().startsWith(FE)) tok = h; });
  const go = async (u, w = 6500) => { await p.goto(FE + u, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(w); };
  await go('/document-dynamic/menu/NHAP_HANG_QT?goods=LT&method=NHAP_DTHAU');
  const api = async (m, u, b) => { const r = await fetch(FE + '/config-engine/api' + u, { method: m, headers: { Authorization: tok, 'Content-Type': 'application/json', 'Accept-Language': 'vi' }, body: b && JSON.stringify(b) }); return r; };
  const js = async (r) => ({ http: r.status, body: (await r.text()).slice(0, 500) });
  const d = (n) => new Date(Date.now() + n * 864e5 + 7 * 36e5).toISOString().slice(0, 10);
  // PM-2547: 2 ca deu bi tu choi (documentIds rong) => khong ghi gi
  for (const id of [37389, 37888]) for (const [k, dt] of [['tuong-lai', d(1)], ['truoc-ngay-lap', '2026-12-01']])
    out[`PM2547_${id}_${k}`] = { dt, ...(await js(await api('PUT', `/business-minutes/${id}/submit`, { signSubmitMode: 'EXTERNAL', extApprovalNo: 'KIEM-TRA', extApprovalDate: dt, documentIds: [] }))) };
  // PM-2548 / PM-2540
  const K1 = 'Quyết định giao nhiệm vụ nhập hàng cho các điểm kho', K2 = 'Quyết định nhập kho', O = 'Chi cục DTNN khu vực I';
  const kinds = await js(await api('GET', '/business-minutes/field-options?code=QDNH&fieldKey=DECISION_KIND')); out.kinds = kinds;
  for (const [k, q] of [
    ['cc141', { DECISION_KIND: K1, DECISION_NO: '141/CV-DTNN', METHOD: 'NHAP_DTHAU', GOODS_CATEGORY_CODE: 'LT' }],
    ['cc142', { DECISION_KIND: K1, DECISION_NO: '142/CV-DTNN', METHOD: 'NHAP_DTHAU', GOODS_CATEGORY_CODE: 'LT' }],
    ['chuoi-thay-the', { DECISION_KIND: K2, DECISION_NO: '0011/QĐ-QLVB', METHOD: 'NHAP_DTHAU', GOODS_CATEGORY_CODE: 'LT' }],
    ['nhanh-da-ket-thuc', { DECISION_KIND: K1, DECISION_NO: '01/CV-DTNN' }],
  ]) out['PM2548_' + k] = await js(await api('GET', '/business-minutes/field-options?' + new URLSearchParams({ code: 'QDNH', fieldKey: 'REPLACED_DOC_NO', ISSUING_ORG_NAME: O, ...q })));
  // PM-2534
  for (const [id, u] of [[38178, 'render-current-template'], [36711, 'render-current-template'], [38178, 'render?view=true']]) {
    const r = await api('GET', `/business-minutes/${id}/${u}`); const buf = Buffer.from(await r.arrayBuffer());
    const f = `pm2534-${id}-${u.split('?')[0]}.pdf`; fs.writeFileSync(path.join(__dirname, f), buf); out['PM2534_' + f] = { http: r.status, type: r.headers.get('content-type'), size: buf.length };
  }
  // PM-2540 cay tien trinh
  await go('/document-dynamic/menu/NHAP_HANG_QT/38178?docCode=QDNH&mode=view&goods=LT&method=NHAP_KHAC', 11000);
  await p.screenshot({ path: path.join(__dirname, 'pm2540-cay.png') });
  out.PM2540_cay = await p.evaluate(() => { const t = document.body.innerText.split('\n').map((x) => x.trim()).filter(Boolean); return t.filter((x) => /QĐ-|thay thế|Chi cục/i.test(x)).slice(0, 25); });
  // PM-2546: nut tren nhieu loai chung tu
  for (const [c, id, dir, m] of [['LNK', 38215, 'N'], ['PNK', 38118, 'N'], ['BKPN', 36614, 'N'], ['BBGN', 16276, 'N'], ['BBDC', 38195, 'N'], ['BBXNKL', 19062, 'N'], ['BCKQ', 37985, 'N'], ['TBNH', 37882, 'N'], ['BBKK', 37593, 'N'], ['BCKK_DXXL', 13510, 'N'], ['BCKK_KCL', 30807, 'N'], ['LXK', 38010, 'X'], ['PXK', 37799, 'X'], ['BKCH_X', 38077, 'X'], ['BBGN_X', 38085, 'X'], ['BBTK', 38241, 'X'], ['BBHD', 38026, 'X'], ['PHH', 37018, 'X'], ['BC_DGTH', 37843, 'X']]) {
    const r = {};
    for (const mode of ['view', 'edit']) {
      await go(`/document-dynamic/menu/${dir === 'N' ? 'NHAP_HANG_QT' : 'XUAT_HANG_QT'}/${id}?docCode=${c}&mode=${mode}`, 5500);
      r[mode] = (await p.locator('button:visible').allInnerTexts()).map((x) => x.trim()).filter((x) => /gửi|duyệt|trình|^lưu$|chỉnh sửa/i.test(x) && !/Tiến trình/i.test(x));
    }
    out.nut[c] = r;
  }
  for (const [n, u] of [['ds-qlvb', '/document-management'], ['qlvb-38247', '/document-management/38247/edit']]) { await go(u, 8000); out.nut[n] = (await p.locator('button:visible').evaluateAll((a) => a.map((b) => (b.innerText || b.getAttribute('aria-label') || b.title || '').trim()))).filter((x) => /gửi|trình|lưu/i.test(x)); out.nut[n + '-url'] = p.url().replace(FE, ''); }
  fs.writeFileSync(path.join(__dirname, 'ket-qua-2.json'), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
  await browser.close();
})().catch((e) => { console.error('LOI ' + e.stack); process.exit(1); });
