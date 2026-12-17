// T-406 A70: TBNH 37470 — chỉ đọc. Ô Số HĐ / Ngày ký HĐ trong render + field-options + (UI xem) + so với LNK.
const P = '/config-engine/api/business-minutes';
const q = (o) => Object.entries(o).map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(v)).join('&');
module.exports = async ({ page, api, log, BASE }) => {
  const id = process.env.ID || '37470';
  const g = ((await api('GET', P + '/' + id)).body || {}).data;
  log('DOC', id, 'status', g.approvalStatus, 'method', g.method, 'DECISION_NO', g.attrs.DECISION_NO, 'CONTRACT_NO', JSON.stringify(g.attrs.CONTRACT_NO), 'CONTRACT_SIGN_DATE', JSON.stringify(g.attrs.CONTRACT_SIGN_DATE), 'PI', g.attrs.PROCESS_INSTANCE_ID);
  const r = ((await api('GET', P + '/render?code=TBNH&id=' + id)).body || {}).data || {};
  const flat = JSON.stringify(r);
  const fields = (r.fields || r.sections || []);
  for (const k of ['CONTRACT_NO', 'CONTRACT_SIGN_DATE']) {
    const i = flat.indexOf('"fieldKey":"' + k + '"'); log('RENDER', k, i < 0 ? 'KHÔNG CÓ' : flat.slice(Math.max(0, i - 20), i + 420));
  }
  const opt = async (fk, p) => { const pp = {}; for (const [k, v] of Object.entries(p)) pp['p.' + k] = v; const x = await api('GET', P + '/field-options?' + q({ code: 'TBNH', fieldKey: fk, ...pp })); return { s: x.status, d: (x.body && (x.body.data ?? x.body)) }; };
  const base = { DECISION_NO: g.attrs.DECISION_NO, DIRECTION: 'IMPORT', METHOD: g.method };
  if (g.attrs.PROCESS_INSTANCE_ID) base.PROCESS_INSTANCE_ID = g.attrs.PROCESS_INSTANCE_ID;
  const o1 = await opt('CONTRACT_NO', base); log('OPT CONTRACT_NO', o1.s, JSON.stringify(o1.d).slice(0, 500));
  const list = Array.isArray(o1.d) ? o1.d : (o1.d && o1.d.options) || [];
  for (const it of list.slice(0, 3)) {
    const o2 = await opt('CONTRACT_SIGN_DATE', { ...base, CONTRACT_NO: it.value }); log('OPT CONTRACT_SIGN_DATE khi CONTRACT_NO=' + it.value, o2.s, JSON.stringify(o2.d).slice(0, 300));
  }
  await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/' + id + '?docCode=TBNH&mode=view&goods=' + ((g.attrs && g.attrs.GOODS_CATEGORY_CODE) || 'LT') + '&method=' + g.method);
  await page.waitForTimeout(15000);
  const t = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  for (const lb of ['Số hợp đồng', 'Ngày ký hợp đồng', 'Thời gian gửi thông báo']) { const i = t.indexOf(lb); log('UI', lb, i < 0 ? 'KHÔNG THẤY' : t.slice(i, i + 90)); }
  await page.screenshot({ path: __dirname + '/t406-a70-37470.png' });
};
