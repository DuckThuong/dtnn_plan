// D13: popup ký ngoài BKCH (PUT submit EXTERNAL) — ngày < Ngày lập, > hôm nay, hợp lệ; ô 9 (SIGN_DATE) có bị BE bỏ khi lưu không.
const fs = require('fs'); const BASE = process.env.BASE || 'http://10.15.24.72:8095'; const CE = BASE + '/config-engine/api'; const TSV = __dirname + '/tao-moi.tsv';
module.exports = async ({ ctx, log, auth }) => {
  const call = async (method, path, data) => { const r = await ctx.request.fetch(CE + path, { method, headers: { authorization: auth, 'content-type': 'application/json' }, data }); const t = (await r.body()).toString('utf8'); let j = null; try { j = JSON.parse(t); } catch {} return { status: r.status(), j, t }; };
  const id = Number(process.env.ID);
  const head = async () => { const d = (await call('GET', '/business-minutes/' + id)).j.data; return { no: d.docNo, st: d.approvalStatus, DOC_DATE: d.attrs.DOC_DATE, SIGN_DATE: d.attrs.SIGN_DATE ?? null, EXT: d.attrs.EXT_APPROVAL_DATE ?? null }; };
  const up = async () => { const r = await ctx.request.fetch(CE + '/documents/upload', { method: 'POST', headers: { authorization: auth }, multipart: { document: { name: 'document.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ documentName: 'E2E-T419', documentNo: 'E2E-T419', issueDate: '2026-12-17' })) }, files: { name: 'e2e-t419.pdf', mimeType: 'application/pdf', buffer: fs.readFileSync(process.env.PDF) } } }); const j = JSON.parse((await r.body()).toString('utf8')); const did = j.data && (j.data.documentId || j.data.id); log('upload', r.status(), 'documentId', did); if (did) fs.appendFileSync(TSV, ['DOCUMENT', did, 'e2e-t419.pdf', 'file ky ngoai', process.env.WHO || 'luong_chicuc3', new Date().toISOString(), 'D13'].join('\t') + '\n'); return did; };
  const sub = async (label, date, did) => { const r = await call('PUT', `/business-minutes/${id}/submit`, { signSubmitMode: 'EXTERNAL', extApprovalNo: 'E2E-T419-' + id, extApprovalDate: date, documentIds: [did] }); log(`CA ${label} | date=${date} => HTTP ${r.status} | ${JSON.stringify(r.j && (r.j.detail || r.j.message))} | trace ${r.j && (r.j.traceId || (r.j.meta && r.j.meta.traceId))}`); log('  sau', JSON.stringify(await head())); };
  log('TRUOC', JSON.stringify(await head()));
  const did = await up(); const h = await head(); const before = new Date(Date.parse(h.DOC_DATE.slice(0, 10) + 'T00:00:00Z') - 86400000).toISOString().slice(0, 10);
  await sub('a < Ngày lập', before, did);
  await sub('b > hôm nay', '2026-12-18', did);
  if (process.env.VALID === '1') await sub('c hợp lệ (=hôm nay)', process.env.VDATE || h.DOC_DATE.slice(0, 10), did);
};
