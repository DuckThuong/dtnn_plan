'use strict';
const { open, fs, path } = require('./lib.cjs');
const out = {};
(async () => {
  const { browser, page: p, FE } = await open('dev', 'DTNN_ADMIN');
  let tok = null; p.on('request', (q) => { const h = q.headers().authorization; if (h && /^Bearer eyJ/.test(h) && q.url().startsWith(FE)) tok = h; });
  await p.goto(FE + '/document-dynamic/menu/NHAP_HANG_QT?goods=LT&method=NHAP_DTHAU'); await p.waitForTimeout(6000);
  const api = async (m, u, b) => { const r = await fetch(FE + '/config-engine/api/business-minutes' + u, { method: m, headers: { Authorization: tok, 'Content-Type': 'application/json' }, body: b && JSON.stringify(b) }); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch (_) {} return { http: r.status, kq: j.detail || j.data || t.slice(0, 200) }; };
  const K1 = 'Quyết định giao nhiệm vụ nhập hàng cho các điểm kho', K2 = 'Quyết định nhập kho', O1 = 'Chi cục DTNN khu vực I', O3 = 'Chi cục DTNN khu vực III';
  for (const [k, o, q] of [
    ['cc141', O1, { DECISION_KIND: K1, DECISION_NO: '141/CV-DTNN', METHOD: 'NHAP_DTHAU', GOODS_CATEGORY_CODE: 'LT' }],
    ['cc142', O1, { DECISION_KIND: K1, DECISION_NO: '142/CV-DTNN', METHOD: 'NHAP_DTHAU', GOODS_CATEGORY_CODE: 'LT' }],
    ['chuoi_thay_the', O1, { DECISION_KIND: K2, DECISION_NO: '0011/QĐ-QLVB', METHOD: 'NHAP_DTHAU', GOODS_CATEGORY_CODE: 'LT' }],
    ['nhanh_da_ket_thuc', O1, { DECISION_KIND: K1, DECISION_NO: '01/CV-DTNN' }],
    ['KV3_391_da_bi_thay', O3, { DECISION_KIND: K1, DECISION_NO: '391/QĐ-CDTNN', METHOD: 'NHAP_KHAC', GOODS_CATEGORY_CODE: 'LT' }],
  ]) { const s = new URLSearchParams({ code: 'QDNH', fieldKey: 'REPLACED_DOC_NO', 'p.ISSUING_ORG_NAME': o }); for (const [a, b] of Object.entries(q)) s.set('p.' + a, b); const r = await api('GET', '/field-options?' + s); out['VBTT_' + k] = { http: r.http, kq: Array.isArray(r.kq) ? r.kq.map((x) => x.value) : r.kq }; }
  const s = new URLSearchParams({ code: 'QDNH', fieldKey: 'DECISION_NO', 'p.DECISION_KIND': K2, 'p.ISSUING_ORG_NAME': O3, 'p.METHOD': 'NHAP_KHAC', 'p.GOODS_CATEGORY_CODE': 'LT', 'p.ISSUING_LEVEL': 'CHI_CUC' });
  const r0 = await api('GET', '/field-options?' + s); out.SoVBCanCu_KV3 = Array.isArray(r0.kq) ? r0.kq.map((x) => x.value).slice(0, 30) : r0;
  const body = (d) => ({ signSubmitMode: 'EXTERNAL', extApprovalNo: 'KIEM-TRA', extApprovalDate: d, documentIds: [] });
  out.BKCH = {}; let ok = 0;
  for (const id of [37787, 37781, 37385, 37320, 35902, 35883, 35824, 35809, 35706, 34086, 34080, 34064, 34060, 33503, 32107, 32105, 32103, 32102, 32099, 31890, 31880, 31495, 31483, 31481, 30919, 30886, 30432, 30378, 30217, 30070, 30037, 30026, 29605, 29579, 22142, 21880, 19282, 18686, 13070, 13069, 13066, 13040, 13038, 12990, 12945, 12863]) {
    const a = await api('PUT', `/${id}/submit`, body('2026-12-18')); out.BKCH[id] = { tuongLai: a.kq };
    if (/ngày/i.test(String(a.kq)) && /Ngày ký|phê duyệt/i.test(String(a.kq))) { out.BKCH[id].truocNgayLap = (await api('PUT', `/${id}/submit`, body('2026-10-01'))).kq; out.BKCH[id].hopLe_khongTep = (await api('PUT', `/${id}/submit`, body('2026-12-17'))).kq; if (++ok >= 2) break; }
  }
  fs.writeFileSync(path.join(__dirname, 'ket-qua-3.json'), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
  await browser.close();
})().catch((e) => { console.error('LOI ' + e.stack); process.exit(1); });
