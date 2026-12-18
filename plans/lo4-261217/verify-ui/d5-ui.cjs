// D5 UI: tạo nháp BKCH NHAP_KHAC (chép 38199, Giám sát nhập tay) bằng API -> mở màn chi tiết -> Gửi duyệt trên màn.
const fs = require('fs'); const CE = '/config-engine/api'; const OUT = __dirname + '/out';
module.exports = async ({ page, api, log, BASE }) => {
  const call = async (m, p, b) => { const r = await api(m, CE + p, b); return { status: r.status, j: r.body }; };
  let id = Number(process.env.NEW_ID || 0);
  if (!id) {
    const d = (await call('GET', '/business-minutes/38199')).j.data; const m = { ...d };
    for (const k of ['docHeaderId','docNo','approvalStatus','executionStatus','approvedDate','signatures','createdBy','createdAt','updatedBy','updatedAt','overdue','superseded','readOnlyRecord','canSign','canReassign','canChangeSigner','canChangeCancelUser','canReject','signedByCurrentUser','cancelLocked','cancelUser','cloneLocked','simSignRequired','extApprovalNo','extApprovalDate','extSendRef','extSentAt','signSubmitMode','currentFileKey','processInstanceId']) delete m[k];
    m.attrs = { ...d.attrs }; for (const k of Object.keys(m.attrs)) if (/^(SIGN_SUBMIT_MODE|EXT_APPROVAL_|EXT_|SIGN_DATE$|DOC_NO$|EXEC_)/.test(k)) delete m.attrs[k];
    m.attrs.DOC_DATE = new Date().toISOString().slice(0, 10); m.attrs.SUPERVISOR_NAME = 'T462 Nguyen Giam Sat Nhap Tay'; delete m.attrs.SUPERVISOR_USER;
    m.crossRefs = (d.crossRefs || []).map((c) => ({ linkDocHeaderId: c.linkDocHeaderId, linkDocNo: c.linkDocNo, linkType: c.linkType, seqNo: c.seqNo }));
    const q = ['GOODS_ID','LOT_ID','WAREHOUSE_ID','DOC_DATE','GOODS_CATEGORY_CODE'].map((k) => `p.${k}=${encodeURIComponent(m.attrs[k] ?? '')}`).join('&');
    const u = await call('GET', `/business-minutes/field-options?code=BKCH&fieldKey=UOM&${q}`); const uom = u.j && Array.isArray(u.j.data) && u.j.data[0];
    if (uom) m.attrs.UOM = String(uom.value); else delete m.attrs.UOM;
    const c = await call('POST', '/business-minutes/create', m);
    log('CREATE', c.status, c.status === 200 ? JSON.stringify({ id: c.j.data.docHeaderId, no: c.j.data.docNo, st: c.j.data.approvalStatus, SUP: c.j.data.attrs.SUPERVISOR_NAME }) : JSON.stringify(c.j).slice(0, 600));
    if (c.status !== 200) return; id = c.j.data.docHeaderId;
    fs.appendFileSync(__dirname + '/tao-moi.tsv', ['DOC_HEADER', id, c.j.data.docNo, 'BKCH', 'luong_chicuc3', new Date().toISOString(), 'T-462 D5 UI'].join('\t') + '\n');
  }
  log('ID', id); process.env.NEW_ID = String(id);
  await page.goto(`${BASE}/document-management/${id}`);
  await page.locator('button').filter({ hasText: /Gửi duyệt|Gửi trình/ }).first().waitFor({ timeout: 120000 }); await page.waitForTimeout(3000);
  await page.screenshot({ path: `${OUT}/d5-1-chi-tiet.png`, fullPage: true });
  log('GIAM SAT tren man', JSON.stringify(await page.locator('input').evaluateAll((a) => a.filter((x) => /T462/.test(x.value)).map((x) => x.getAttribute('formcontrolname') || x.id))));
  log('NUT', JSON.stringify(await page.locator('button').evaluateAll((a) => a.map((x) => (x.innerText || '').trim()).filter(Boolean))));
  await page.locator('button').filter({ hasText: /Gửi duyệt|Gửi trình/ }).first().click(); await page.waitForTimeout(4000);
  await page.screenshot({ path: `${OUT}/d5-2-sau-bam-gui-duyet.png`, fullPage: true });
  for (const t of await page.locator('[role=dialog],.p-dialog,.p-toast-message').allInnerTexts()) log('DIALOG', t.replace(/\s+/g, ' ').slice(0, 900));
};
