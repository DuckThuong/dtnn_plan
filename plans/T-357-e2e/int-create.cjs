// T-357 AC-2 bước 1 (GHI THẬT, ALLOW_WRITE=1, luong_chicuc3): BKCH KV3 mới chép từ 37883, Ngày lập hôm nay, KHÔNG có Ngày ký.
const fs = require('fs');
const CE = process.env.CE_LOCAL + '/api';
const OUT = String.raw`C:\Users\thuongtd6\Desktop\FPT\DTNN\plans\T-357-e2e`;
module.exports = async function s({ ctx, log, auth }) {
  const call = async (method, path, data) => {
    const r = await ctx.request.fetch(CE + path, { method, headers: { authorization: auth, 'content-type': 'application/json' }, data });
    const t = (await r.body()).toString('utf8'); let j = null; try { j = JSON.parse(t); } catch { /* */ }
    return { status: r.status(), j, t };
  };
  let id = Number(process.env.NEW_ID || 0);
  if (!id) {
    const g = await call('GET', `/business-minutes/${process.env.SRC || 37883}`);
    if (g.status !== 200) { log('GET src', g.status, g.t.slice(0, 300)); return; }
    const d = g.j.data; const m = { ...d };
    for (const k of ['docHeaderId', 'docNo', 'approvalStatus', 'executionStatus', 'approvedDate', 'signatures', 'createdBy', 'createdAt', 'updatedBy', 'updatedAt',
      'overdue', 'superseded', 'readOnlyRecord', 'canSign', 'canReassign', 'canChangeSigner', 'canChangeCancelUser', 'canReject', 'signedByCurrentUser',
      'cancelLocked', 'cancelUser', 'cloneLocked', 'simSignRequired', 'extApprovalNo', 'extApprovalDate', 'extSendRef', 'extSentAt', 'signSubmitMode', 'currentFileKey', 'processInstanceId']) delete m[k];
    m.attrs = { ...d.attrs };
    for (const k of Object.keys(m.attrs)) if (/^(SIGN_SUBMIT_MODE|EXT_APPROVAL_|SIGN_DATE$|DOC_NO$|EXEC_)/.test(k)) delete m.attrs[k];
    m.attrs.DOC_DATE = '2026-12-16';
    m.crossRefs = (d.crossRefs || []).map((c) => ({ linkDocHeaderId: c.linkDocHeaderId, linkDocNo: c.linkDocNo, linkType: c.linkType, seqNo: c.seqNo }));
    fs.writeFileSync(`${OUT}\\src-${process.env.SRC || 37883}.json`, JSON.stringify(d, null, 2));
    // ĐVT theo Tên hàng DTQG như form tự điền (field-options, chỉ GET)
    const q = ['GOODS_ID', 'LOT_ID', 'WAREHOUSE_ID', 'DOC_DATE', 'GOODS_CATEGORY_CODE'].map((k) => `p.${k}=${encodeURIComponent(m.attrs[k] ?? '')}`).join('&');
    const u = await call('GET', `/business-minutes/field-options?code=BKCH&fieldKey=UOM&${q}`);
    log('UOM options', u.status, u.t.slice(0, 300));
    const uom = u.j && Array.isArray(u.j.data) && u.j.data[0];
    if (uom) m.attrs.UOM = String(uom.value); else delete m.attrs.UOM; // trống ⇒ BE tự điền theo Tên hàng
    for (const k of (process.env.DROP || '').split(',').filter(Boolean)) delete m.attrs[k];
    const c = await call('POST', '/business-minutes/create', m);
    log('CREATE', c.status, c.status === 200 ? JSON.stringify({ id: c.j.data.docHeaderId, no: c.j.data.docNo, st: c.j.data.approvalStatus, SIGN_DATE: c.j.data.attrs.SIGN_DATE ?? null }) : c.t.slice(0, 600));
    if (c.status !== 200) return;
    id = c.j.data.docHeaderId;
  }
  const p = await call('GET', `/business-minutes/${id}/signer-plan`);
  const steps = (p.j && p.j.data && p.j.data.steps) || [];
  for (const st of steps) log('STEP', st.stepKey, st.stepName, st.signRole, 'editable=' + st.editable, 'default=' + st.defaultUsername, 'opts=' + JSON.stringify((st.optionUsernames || []).filter((u) => /luong|thukho|kv3|cc3|thuong/i.test(u))), 'n=' + (st.optionUsernames || []).length, 'cand=' + JSON.stringify(st.defaultCandidates || []).slice(0, 300));
  const ch = await call('GET', `/business-minutes/${id}/submit-channel`);
  log('CHANNEL', ch.status, ch.t.slice(0, 200));
};
