// #25 VIS-1812 bổ sung — E2E chỉ đọc (trừ 1 lần lưu serial CHỈ ở BE local, mong đợi bị chặn 400). In 1 dòng / phép kiểm.
// CASES theo tài khoản: TBNH (id:mong đợi), VOUCHERS (Số QĐ:id PNK), TREE (QĐ gốc:id QĐ con), SERIAL_SAVE (id NHVK).
const CE = '/config-engine/api';
module.exports = async ({ api, log }) => {
  const be = process.env.CE_LOCAL ? 'LOCAL' : 'DEV-CU'; const tag = process.env.TAG || '?';
  const msg = (r) => String((r.body && (r.body.detail || r.body.message || r.body.error)) || '').slice(0, 140);
  const ids = (o, acc = new Set()) => { if (Array.isArray(o)) o.forEach((x) => ids(x, acc)); else if (o && typeof o === 'object') { if (o.docHeaderId) acc.add(Number(o.docHeaderId)); Object.values(o).forEach((v) => ids(v, acc)); } return acc; };
  for (const c of (process.env.TBNH || '').split(',').filter(Boolean)) {
    const id = Number(c);
    const s = await api('POST', CE + '/business-minutes/search', { filter: { direction: 'IMPORT', docTypeCode: 'TBNH', docHeaderIds: [id] }, pagination: { page: 1, size: 5 } });
    const rows = s.body?.data?.content ?? [];
    const d = await api('GET', `${CE}/business-minutes/${id}`);
    log(`TBNH|${be}|${tag}|${id}|search=${s.status}:${rows.some((x) => x.docHeaderId === id) ? 'THAY' : 'KHONG'}|detail=${d.status}${d.status === 200 ? '' : ':' + msg(d)}`);
  }
  for (const c of (process.env.VOUCHERS || '').split(';').filter(Boolean)) {
    const [no, want] = c.split('|');
    const r = await api('GET', `${CE}/business-minutes/import-serial/vouchers?decisionNo=${encodeURIComponent(no)}`);
    const list = r.body?.data ?? [];
    const got = (Array.isArray(list) ? list : []).map((x) => x.docHeaderId ?? x.voucherId ?? x.id);
    log(`VOUCHERS|${be}|${tag}|${no}|status=${r.status}|n=${got.length}|${want}:${got.map(Number).includes(Number(want)) ? 'THAY' : 'KHONG'}|ids=${got.join(',')}${r.status === 200 ? '' : '|' + msg(r)}`);
  }
  for (const c of (process.env.TREE || '').split(';').filter(Boolean)) {
    const [qd, kids] = c.split('|');
    const t = await api('GET', `${CE}/business-minutes/${qd}/decision-tree`);
    const all = ids(t.body?.data ?? t.body);
    log(`TREE|${be}|${tag}|${qd}|status=${t.status}|${kids.split(',').map((k) => `${k}:${all.has(Number(k)) ? 'THAY' : 'KHONG'}`).join(' ')}`);
  }
  if (process.env.SERIAL_SAVE) {
    if (be !== 'LOCAL') { log('SERIAL_SAVE|bỏ qua trên DEV-CU (BE cũ không chặn ⇒ sẽ ghi thật)'); return; }
    const id = Number(process.env.SERIAL_SAVE);
    const g = await api('GET', `${CE}/business-minutes/${id}`);
    if (g.status !== 200) { log(`SERIAL_SAVE|${be}|${tag}|${id}|GET=${g.status}:${msg(g)}`); return; }
    const d = g.body.data; const before = d.updatedAt;
    const m = { ...d }; for (const k of ['signatures', 'canSign', 'canReassign', 'canChangeSigner', 'canChangeCancelUser', 'canReject', 'signedByCurrentUser', 'readOnlyRecord', 'overdue', 'superseded']) delete m[k];
    const u = await api('PUT', `${CE}/business-minutes/update`, m);
    const g2 = await api('GET', `${CE}/business-minutes/${id}`);
    log(`SERIAL_SAVE|${be}|${tag}|${id}|voucher=${d.attrs?.VOUCHER_NO}|update=${u.status}:${msg(u)}|updatedAt ${before} -> ${g2.body?.data?.updatedAt}`);
  }
};
