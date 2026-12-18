// D5 đối chứng ĐCNB: chép BKCH 37171-ĐCNB (37371, người lập luong_chicuc3), Giám sát nhập tay -> UI mở popup chuỗi ký (KHÔNG xác nhận) -> xoá nháp.
const fs = require('fs'); const CE = '/config-engine/api'; const OUT = __dirname + '/out';
module.exports = async ({ page, api, log, BASE }) => {
  const call = async (m, p, b) => { const r = await api(m, CE + p, b); return { status: r.status, j: r.body }; };
  const d = (await call('GET', '/business-minutes/37371')).j.data; const m = { ...d };
  log('MAU', d.docNo, d.method, d.approvalStatus, 'SUP=', d.attrs.SUPERVISOR_NAME ?? null);
  for (const k of ['docHeaderId','docNo','approvalStatus','executionStatus','approvedDate','signatures','createdBy','createdAt','updatedBy','updatedAt','overdue','superseded','readOnlyRecord','canSign','canReassign','canChangeSigner','canChangeCancelUser','canReject','signedByCurrentUser','cancelLocked','cancelUser','cloneLocked','simSignRequired','extApprovalNo','extApprovalDate','extSendRef','extSentAt','signSubmitMode','currentFileKey','processInstanceId']) delete m[k];
  m.attrs = { ...d.attrs }; for (const k of Object.keys(m.attrs)) if (/^(SIGN_SUBMIT_MODE|EXT_APPROVAL_|EXT_|SIGN_DATE$|DOC_NO$|EXEC_)/.test(k)) delete m.attrs[k];
  m.attrs.DOC_DATE = new Date().toISOString().slice(0, 10); m.attrs.SUPERVISOR_NAME = 'T462 Giam Sat DCNB Nhap Tay'; delete m.attrs.SUPERVISOR_USER; if (process.env.OVR) Object.assign(m.attrs, JSON.parse(process.env.OVR));
  m.crossRefs = (d.crossRefs || []).map((c) => ({ linkDocHeaderId: c.linkDocHeaderId, linkDocNo: c.linkDocNo, linkType: c.linkType, seqNo: c.seqNo }));
  const c = await call('POST', '/business-minutes/create', m);
  log('CREATE', c.status, c.status === 200 ? JSON.stringify({ id: c.j.data.docHeaderId, no: c.j.data.docNo, st: c.j.data.approvalStatus, SUP: c.j.data.attrs.SUPERVISOR_NAME }) : JSON.stringify(c.j).slice(0, 700));
  if (c.status !== 200) return; const id = c.j.data.docHeaderId;
  fs.appendFileSync(__dirname + '/tao-moi.tsv', ['DOC_HEADER', id, c.j.data.docNo, 'BKCH-DCNB', 'luong_chicuc3', new Date().toISOString(), 'T-462 D5 doi chung DCNB (xoa sau khi chay)'].join('\t') + '\n');
  try {
    page.on('response', async (r) => { if (new RegExp(`/${id}/signer-plan`).test(r.url())) { let b = ''; try { b = (await r.text()).slice(0, 900); } catch {} log('SIGNER-PLAN', r.status(), b); } });
    await page.goto(`${BASE}/document-management/${id}`);
    await page.locator('button').filter({ hasText: /Gửi trình/ }).first().waitFor({ timeout: 120000 }); await page.waitForTimeout(2500);
    await page.locator('button').filter({ hasText: /Gửi trình/ }).first().click(); await page.waitForTimeout(2500);
    await page.getByText('Trình duyệt trong hệ thống').first().click(); await page.waitForTimeout(800);
    const dl = () => page.locator('[role=dialog]').last();
    await dl().locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }).last().click(); await page.waitForTimeout(5000);
    for (const t of await page.locator('[role=dialog]').allInnerTexts()) log('DIALOG', t.replace(/\s+/g, ' ').slice(0, 600));
    if (/Cảnh báo/.test(await dl().innerText())) { await dl().locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }).last().click(); await page.waitForTimeout(6000); }
    await page.screenshot({ path: `${OUT}/d5-dcnb-chuoi-ky.png`, fullPage: true });
    for (const t of await page.locator('[role=dialog]').allInnerTexts()) log('POPUP CHUOI KY', t.replace(/\s+/g, ' ').slice(0, 900));
    await dl().locator('button').filter({ hasText: /^\s*Hủy\s*$/ }).last().click().catch(() => null);
  } finally {
    const del = await call('DELETE', `/business-minutes/delete/${id}`); log('XOA NHAP', id, del.status);
  }
};

