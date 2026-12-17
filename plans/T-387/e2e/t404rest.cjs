// T-404 bổ sung D10 / D15 / B7 — chỉ đọc (dev.cjs chặn mọi request ghi). node dev.cjs <user> <pass> t404rest.cjs
const P = '/config-engine/api/business-minutes';
module.exports = async ({ api, log }) => {
  const batch = async (code, items) => {
    const r = await api('POST', P + '/field-options/batch', { code, items });
    return { status: r.status, data: (r.body && (r.body.data || r.body)) || [] };
  };
  const opts = (r, i = 0) => ((r.data[i] || {}).options) || [];

  log('===== D10 nhánh 37331:90055 (385/QĐ-DTNN) =====');
  const PI = '1813f8b4-f20b-11f1-98b7-0242ac140006'; const QD = '385/QĐ-DTNN';
  for (const code of (process.env.D10 === '0' ? [] : ['LNK', 'PNK', 'BBDC', 'BKPN'])) {
    for (const [lb, params] of [['PI', { DIRECTION: 'IMPORT', PROCESS_INSTANCE_ID: PI, METHOD: 'NHAP_DCNB' }], ['noPI', { DIRECTION: 'IMPORT', METHOD: 'NHAP_DCNB' }]]) {
      const r = await batch(code, [{ fieldKey: 'DECISION_NO', params }]);
      const o = opts(r);
      log(`D10 ${code} [${lb}] HTTP ${r.status} tong ${o.length} co_385 ${o.some((x) => x.value === QD)}`, lb === 'PI' ? JSON.stringify(o.find((x) => x.value === QD)) : '', (r.data[0] || {}).error || '');
    }
  }

  log('===== D15 BBĐC theo số =====');
  for (const id of ['37537', '21689', '13541']) {
    const d = ((await api('GET', P + '/' + id)).body || {}).data || {};
    const a = d.attrs || d.attributes || d.fields || {};
    const pick = (k) => (a[k] !== undefined ? a[k] : d[k] !== undefined ? d[k] : (d.header || {})[k]);
    const keys = ['DOC_NO', 'METHOD', 'DECISION_NO', 'CONTRACT_NO', 'CONTRACT_GOODS_ID', 'WAREHOUSE_ID', 'TOTAL_QTY', 'UNIT_PRICE', 'AMOUNT'];
    const saved = Object.fromEntries(keys.map((k) => [k, pick(k)]));
    log(`D15 ${id} saved`, JSON.stringify(saved));
    const params = {}; for (const k of keys.slice(1, 7)) if (saved[k] != null) params[k] = String(saved[k]);
    params.METHOD = { '37537': 'NHAP_DCNB', '21689': 'NHAP_DCNB', '13541': 'NHAP_DTHAU' }[id]; // DOC_HEADER.METHOD (SELECT DEV)
    const r = await batch('BBDC', [{ fieldKey: 'UNIT_PRICE', params }]);
    const up = r.data[0] && (r.data[0].value ?? r.data[0].options);
    const r2 = await batch('BBDC', [{ fieldKey: 'AMOUNT', params: { ...params, UNIT_PRICE: String(Array.isArray(up) ? (up[0] || {}).value : up) } }]);
    log(`D15 ${id} field-options UNIT_PRICE HTTP ${r.status} ${JSON.stringify(up)} ${(r.data[0] || {}).error || ''} | AMOUNT HTTP ${r2.status} ${JSON.stringify(r2.data[0] && (r2.data[0].value ?? r2.data[0].options))} ${(r2.data[0] || {}).error || ''}`);
    log('D15 raw', JSON.stringify(r.data).slice(0,400), '|', JSON.stringify(r2.data).slice(0,400));
    if (!Object.keys(a).length) log('D15 raw keys', Object.keys(d).join(','));
  }

  log('===== B7 NHVK =====');
  const b = await batch('NHVK', [{ fieldKey: 'SERIAL_PROGRESS', params: {} }]);
  log('B7 field-options SERIAL_PROGRESS', b.status, JSON.stringify(opts(b)));
};
