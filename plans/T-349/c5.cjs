const { mk } = require('./lib.cjs');
module.exports = async (c) => {
  const { log } = c; const api = mk(c);
  const p = { ISSUER_LEVEL:'4', DECISION_KIND:'Quyết định nhập kho', METHOD:'NHAP_KHAC', ISSUING_ORG_NAME:'Chi cục DTNN khu vực III', CATEGORY_CODE:'LT' };
  const r = await api('POST','/config-engine/api/business-minutes/field-options/batch',{ code:'QDNH', items:[{ fieldKey:'DECISION_NO', gridKey:null, params:p }], prefetch:true });
  const o = r.body.data[0].options.map(x=>x.value);
  log('D1 status', r.status, 'options Số văn bản căn cứ (QĐ nhập kho Chi cục):', JSON.stringify(o));
  log('D1 chứa 20/QĐ-CC-KV3 (đã thay):', o.includes('20/QĐ-CC-KV3'), '| chứa 27/QĐ-CC-KV3 (mới):', o.includes('27/QĐ-CC-KV3'));
};
