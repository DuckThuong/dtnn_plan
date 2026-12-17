// T-357 E2E ký ngoài (GHI THẬT qua config-engine LOCAL → DB DEV, ALLOW_WRITE=1, tài khoản admin):
// BKCH 37585 (Ngày lập 2026-12-10): 2026-12-09 (< Ngày lập) chặn · 2026-12-17 (> hôm nay 16/12) chặn · 2026-12-12 hợp lệ.
// LNK 38148 (Ngày lập 2026-12-15): 2026-12-20 (tương lai) ⇒ ghi câu báo thật (mong đợi câu chung extApprovalDate.future).
const fs = require('fs');
const CE = process.env.CE_LOCAL + '/api';
const BKCH = Number(process.env.BKCH || 37585), LNK = Number(process.env.LNK || 38148);
module.exports = async function s({ ctx, log, auth }) {
  const call = async (method, path, data) => {
    const r = await ctx.request.fetch(CE + path, { method, headers: { authorization: auth, 'content-type': 'application/json' }, data });
    const t = (await r.body()).toString('utf8'); let j = null; try { j = JSON.parse(t); } catch { /* */ }
    return { status: r.status(), j, t };
  };
  const upload = async (name) => {
    const r = await ctx.request.fetch(`${CE}/documents/upload`, { method: 'POST', headers: { authorization: auth },
      multipart: { document: { name: 'document.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ documentName: name, documentNo: name, issueDate: '2026-12-12' })) },
        files: { name: 'e2e-t357.pdf', mimeType: 'application/pdf', buffer: fs.readFileSync(process.env.PDF) } } });
    const j = JSON.parse((await r.body()).toString('utf8'));
    const id = j.data && (j.data.documentId || j.data.id);
    log('upload', r.status(), '→ documentId', id);
    return id;
  };
  const head = async (id) => { const g = await call('GET', `/business-minutes/${id}`); const d = g.j && g.j.data; return d && { no: d.docNo, st: d.approvalStatus, mode: d.signSubmitMode, DOC_DATE: d.attrs.DOC_DATE, SIGN_DATE: d.attrs.SIGN_DATE ?? null }; };
  const submit = async (label, id, date, docId) => {
    const body = { signSubmitMode: 'EXTERNAL', extApprovalNo: 'E2E-T357-' + id, extApprovalDate: date, documentIds: [docId] };
    const r = await call('PUT', `/business-minutes/${id}/submit`, body);
    const msg = r.j ? (r.j.detail || r.j.message) : r.t.slice(0, 300);
    log(`CA ${label} | PUT /business-minutes/${id}/submit extApprovalDate=${date} ⇒ HTTP ${r.status} | message: ${JSON.stringify(msg)}`);
    return r;
  };
  log('TRƯỚC BKCH', BKCH, JSON.stringify(await head(BKCH)));
  log('TRƯỚC LNK', LNK, JSON.stringify(await head(LNK)));
  const docB = await upload('E2E-T357-BKCH');
  // Ngày (a) = Ngày lập − 1 ngày, tính từ chính bản ghi (lần chạy 37351 dùng ngày cố định 09/12 ≥ Ngày lập 07/12 ⇒ thành ca hợp lệ)
  const before = await head(BKCH);
  const dayBefore = new Date(Date.parse(before.DOC_DATE.slice(0, 10) + 'T00:00:00Z') - 86400000).toISOString().slice(0, 10);
  await submit('AC3-a (< Ngày lập)', BKCH, dayBefore, docB);
  log('  sau ca a', JSON.stringify(await head(BKCH)));
  await submit('AC3-b (> hôm nay)', BKCH, '2026-12-17', docB);
  log('  sau ca b', JSON.stringify(await head(BKCH)));
  const docL = await upload('E2E-T357-LNK');
  await submit('LNK (tương lai)', LNK, '2026-12-20', docL);
  log('  sau ca LNK', JSON.stringify(await head(LNK)));
  if (process.env.VALID === '1') {
    await submit('AC3-c (hợp lệ)', BKCH, '2026-12-12', docB);
    log('  sau ca c', JSON.stringify(await head(BKCH)));
  }
};
