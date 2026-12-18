// Đọc / sửa attrs của 1 chứng từ Dự thảo. ID=<id>  ATTRS=K=V;K=V (bỏ trống = chỉ đọc)  Ghi bằng PUT /business-minutes/update (cần -Write 1).
module.exports = async ({ log, api }) => {
  const id = process.env.ID;
  const g = await api('GET', `/config-engine/api/business-minutes/${id}`);
  const d = g.body && g.body.data; if (!d) { log('GET lỗi', g.status); return; }
  const a = d.attrs || {};
  log('INFO', id, d.docTypeCode, d.method, d.approvalStatus, d.processKey, 'warehouseId=', d.warehouseId);
  log('ATTR-KHO', JSON.stringify(Object.fromEntries(Object.entries(a).filter(([k]) => /WAREHOUSE|SITE|STOREHOUSE|DELIVER|LOT|COMPARTMENT|ORG/i.test(k)))));
  if (!process.env.ATTRS) return;
  for (const kv of process.env.ATTRS.split(';').filter(Boolean)) { const [k, v] = kv.split('='); log('SỬA', k, a[k], '->', v); a[k] = v; }
  d.attrs = a;
  const r = await api('PUT', '/config-engine/api/business-minutes/update', d);
  log('UPDATE', r.status, JSON.stringify(r.body).slice(0, 500));
};
