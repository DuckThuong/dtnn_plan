const fs=require('fs'); const { mk } = require('./lib.cjs');
module.exports = async (c) => {
  const { log, ctx, auth } = c; const api = mk(c);
  const pdf = fs.readFileSync(__dirname+'/t349-ky.pdf');
  const up = await ctx.request.fetch('http://localhost:8104/api/documents/upload', { method:'POST', headers:{ authorization: auth, 'X-Doc-Screen':'DOCUMENT_MANAGEMENT' },
    multipart: { document: { name:'document.json', mimeType:'application/json', buffer: Buffer.from(JSON.stringify({ documentNo:'T349-KY', documentName:'T349 ban ky', documentType:'SIGNED', status:1 })) },
                 files: { name:'t349.pdf', mimeType:'application/pdf', buffer: pdf } } });
  const ub = (await up.body()).toString('utf8'); log('upload', up.status(), ub.slice(0,400));
  let id; try { const j = JSON.parse(ub); id = j.data.documentId; } catch {}
  if (!id) return;
  const s = await api('PUT', '/config-engine/api/business-minutes/38178/submit', { signSubmitMode:'EXTERNAL', extApprovalNo:'T349-QLVB-01', extApprovalDate:'2026-12-15', documentIds:[id] });
  log('submit', s.status, JSON.stringify(s.body).slice(0,400));
  const g = (await api('GET','/config-engine/api/business-minutes/38178')).body.data; log('state', g.approvalStatus, g.canSign);
};

