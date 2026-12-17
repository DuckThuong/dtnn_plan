module.exports = async ({ api, log }) => {
  const g = await api('GET', '/config-engine/api/business-minutes/38199'); const a = g.body.data.attrs;
  const ps = {}; for (const k of ['DOC_DATE','DECISION_NO','LOT_ID','WAREHOUSE_ID','STOREHOUSE_ID','COMPARTMENT_ID','CONTRACT_NO','GOODS_CATEGORY_CODE','PLAN_YEAR']) ps[k]=a[k];
  ps.DOC_DATE = new Date().toISOString().slice(0,10);
  const r = await api('POST', '/config-engine/api/business-minutes/field-options/batch', { code: 'BKCH', items: [{ fieldKey: 'GOODS_ID', params: ps }] });
  log(r.status, JSON.stringify(r.body).slice(0, 800));
  ps.DOC_DATE = a.DOC_DATE;
  const r2 = await api('POST', '/config-engine/api/business-minutes/field-options/batch', { code: 'BKCH', items: [{ fieldKey: 'GOODS_ID', params: ps }] });
  log('theo ngày 38199', r2.status, JSON.stringify(r2.body).slice(0, 800));
};
