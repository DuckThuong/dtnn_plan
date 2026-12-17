// T-445 E2E: LNK/PNK ĐCNB — trần theo WH_ASSIGN của QĐ giao NV. Tạo nháp mới từ mẫu có sẵn (chỉ đọc mẫu), xoá ngay nháp tự tạo.
const fs = require('fs'); const path = require('path');
const CE = '/config-engine/api/business-minutes';
const MODE = process.env.T445_MODE || 'run';
module.exports = async ({ api, log }) => {
  const get = async (id) => (await api('GET', `${CE}/${id}`)).body?.data;
  if (MODE === 'dump') { for (const id of [31469, 31602, 28609, 28624, 36541, 36815, 38214, 37764]) { const d = await get(id); fs.writeFileSync(path.join(__dirname, `run/mau-${id}.json`), JSON.stringify(d, null, 1)); log(id, d ? [d.docTypeCode, d.method, d.docNo, d.branchKey, Object.keys(d.gridAttrs || {})].join(' | ') : 'KHONG DOC DUOC'); } return; }
  const mau = (id) => JSON.parse(fs.readFileSync(path.join(__dirname, `run/mau-${id}.json`), 'utf8'));
  const TODAY = '2026-12-17'; const out = [];
  // Dựng nháp mới: bỏ id / số / chữ ký / trạng thái của mẫu
  const build = (id, o) => { const { qd, wh, site, goods, qty } = o;
    const m = mau(id); const a = { ...m.attrs }; const isPnk = m.docTypeCode === 'PNK';
    for (const k of Object.keys(a)) if (/^(EXT_APPROVAL|NH_SUM_|DOC_NO$|SIGN_SUBMIT|TOTAL_|DEBIT|CREDIT)/.test(k)) delete a[k];
    if (qd) { a.DECISION_NO = qd; delete a.DECISION_SIGN_DATE; if (a.NH_DECISION_SITE_KEY) a.NH_DECISION_SITE_KEY = `${qd}#${wh?.[0] || a.STOREHOUSE_ID}`; a.NH_TRANSFER_SITE_KEY = `${qd}#${site || 9}`; }
    if (wh) { a.STOREHOUSE_ID = wh[0]; if (isPnk) { a.COMPARTMENT_ID = wh[1]; a.LOT_ID = wh[2]; a.NH_SELECTED_LOCATION = wh[2]; } a.WAREHOUSE_ID = isPnk ? wh[2] : wh[0]; }
    a.SIGN_DATE = TODAY; a.DOC_DATE = TODAY; if (isPnk) { a.RECEIVE_DATE = TODAY; a.HANDOVER_TIME = TODAY + 'T08:00'; a.DELIVERER_NAME = 'E2E T-445'; } else { a.DEADLINE_DATE = '2026-12-31'; a.BASIS_CONTENT = 'E2E T-445 nháp tự xoá'; }
    delete a.ORDER_DEADLINE_DATE;
    const r = { ...m.gridAttrs.GOODS[0] }; for (const k of ['TRANSFER_QUOTA_QTY', 'TRANSFER_REMAIN_QTY', 'AMOUNT', 'LINE_NOTE', 'GOODS_NAME', 'GOODS_CODE', 'TRANSFER_PRICE', ...(o.bo || [])]) delete r[k];
    if (goods) { r.GOODS_ID = goods; delete r.GOODS_NAME; delete r.GOODS_CODE; }
    r[isPnk ? 'ACTUAL_QTY' : 'DOC_QTY'] = String(qty); if (isPnk && r.WAREHOUSE_ID) r.WAREHOUSE_ID = a.WAREHOUSE_ID;
    return { direction: 'IMPORT', docTypeCode: m.docTypeCode, method: m.method, processKey: m.processKey, planYear: 2026, orgUnitId: m.orgUnitId, warehouseId: Number(a.WAREHOUSE_ID), status: 1, attrs: a, gridAttrs: { GOODS: [r] } };
  };
  const only = process.env.T445_ONLY;
  const V = [
    ['LNK-b1-b', 28609, { qd: '1523/QĐ-CC-HN', qty: 2001 }, 'CHAN'], ['LNK-b1-a', 28609, { qd: '1523/QĐ-CC-HN', qty: 2000 }, 'LUU'],
    ['LNK-b2-b', 28609, { qd: '1136/QĐ-CC-HN', qty: 2001 }, 'CHAN'], ['LNK-b2-a', 28609, { qd: '1136/QĐ-CC-HN', qty: 2000 }, 'LUU'],
    ['LNK-c-kho', 28609, { qd: '1523/QĐ-CC-HN', qty: 1, wh: ['17'], site: 10 }, 'CHAN'], ['LNK-c-hang', 28609, { qd: '1523/QĐ-CC-HN', qty: 1, goods: '1515' }, 'CHAN'],
    ['PNK-b1-b', 28624, { qd: '1523/QĐ-CC-HN', qty: 2001 }, 'CHAN'], ['PNK-b1-a', 28624, { qd: '1523/QĐ-CC-HN', qty: 2000 }, 'LUU'],
    ['PNK-b2-b', 28624, { qd: '1136/QĐ-CC-HN', qty: 2001 }, 'CHAN'], ['PNK-b2-a', 28624, { qd: '1136/QĐ-CC-HN', qty: 2000 }, 'LUU'],
    ['PNK-c-kho', 28624, { qd: '1523/QĐ-CC-HN', qty: 1, wh: ['17', '86', '263'], site: 10 }, 'CHAN'], ['PNK-c-hang', 28624, { qd: '1523/QĐ-CC-HN', qty: 1, goods: '1515' }, 'CHAN'],
    ...[[36541,'16'],[36815,'31']].map(([m, g]) => ['LNK-d-luu-' + m, m, { qty: 1, goods: g, bo: ['UOM', 'CONTRACT_QTY'] }, 'LUU']), ['LNK-d-dthau-het-hd', 38214, { qty: 1 }, 'CHAN theo HOP DONG'],
    ['PNK-d-dthau', 37764, { qty: 1, goods: '16', bo: ['UOM', 'DOC_QTY'] }, 'LUU'],
  ];
  for (const [ten, id, o, kyVong] of V) {
    if (only && !ten.includes(only)) continue;
    const r = await api('POST', `${CE}/create`, build(id, o)); const d = r.body?.data; const newId = d && (typeof d === 'object' ? d.docHeaderId : Number(d));
    const x = { ten, mau: id, vao: o, kyVong, http: r.status, loi: r.status === 200 ? null : (r.body || r.buf.toString('utf8').slice(0, 600)) };
    if (newId) {
      const s = await get(newId); x.nhap = { id: newId, docNo: s?.docNo, branchKey: s?.branchKey, st: s?.approvalStatus, kho: s?.attrs?.NH_TRANSFER_SITE_KEY, hang: s?.gridAttrs?.GOODS };
      const del = await api('DELETE', `${CE}/delete/${newId}`); x.xoa = del.status; if (del.status !== 200) x.xoaLoi = del.body?.message; x.docLaiSauXoa = (await api('GET', `${CE}/${newId}`)).status;
    }
    out.push(x); log(JSON.stringify(x));
  }
  fs.writeFileSync(path.join(__dirname, `run/e2e-${only || 'all'}.json`), JSON.stringify(out, null, 1));
};