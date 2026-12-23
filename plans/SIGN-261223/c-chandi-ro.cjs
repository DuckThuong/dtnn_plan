// CHAN-DI chỉ đọc: với user đang đăng nhập, mỗi chứng từ IDS: chi tiết (BE local + DEV), signer-admin/options (Đổi người ký),
// Việc của tôi (/my-work/summary có thẻ của chứng từ?), mở FE local /document-management/{id} xem nút. Không bấm gì ghi.
const CE = '/config-engine/api'; const OUT = __dirname + '/out';
module.exports = async ({ page, ctx, api, log, BASE, auth }) => {
  const who = process.env.WHO || 'user';
  const ids = (process.env.IDS || '23348,37125,37255').split(',').map(Number);
  const dev = async (p) => { try { const x = await ctx.request.fetch(`${BASE}${CE}${p}`, { headers: { authorization: auth } }); let j = null; try { j = JSON.parse((await x.body()).toString('utf8')); } catch {} return { status: x.status(), body: j }; } catch (e) { return { status: 'ERR', body: e.message.split('\n')[0] }; } };
  const msg = (b) => (b && (b.detail || b.message || b.errorCode)) || null;
  const optBrief = (r) => { const d = r.body && r.body.data; return r.status === 200 && d ? JSON.stringify({ step: d.stepKey ?? d.step?.stepKey ?? null, stepName: d.stepName ?? d.step?.stepName ?? null, current: d.currentUsername ?? d.current ?? null, n: (d.options || d.candidates || d.users || []).length, sample: (d.options || d.candidates || d.users || []).slice(0, 4).map((o) => o.username || o.value || o) }).slice(0, 400) : `${r.status} ${JSON.stringify(msg(r.body) || r.body).slice(0, 300)}`; };
  const mw = await api('GET', `${CE}/my-work/summary`); const mwTxt = JSON.stringify(mw.body || {});
  const mwDev = await dev('/my-work/summary'); const mwDevTxt = JSON.stringify(mwDev.body || {});
  for (const id of ids) {
    const r = await api('GET', `${CE}/business-minutes/${id}`); const d = (r.body && r.body.data) || {};
    const rd = await dev(`/business-minutes/${id}`); const dd = (rd.body && rd.body.data) || {};
    log(who, 'DETAIL', id, 'LOCAL', r.status, r.status === 200 ? JSON.stringify({ no: d.docNo, st: d.approvalStatus, canSign: d.canSign, canChangeSigner: d.canChangeSigner, canReassign: d.canReassign, readOnly: d.readOnlyRecord }) : JSON.stringify(msg(r.body)).slice(0, 200),
      '| DEV', rd.status, rd.status === 200 ? JSON.stringify({ canChangeSigner: dd.canChangeSigner, readOnly: dd.readOnlyRecord }) : JSON.stringify(msg(rd.body)).slice(0, 200));
    const o = await api('GET', `${CE}/business-minutes/${id}/signer-admin/options`); const od = await dev(`/business-minutes/${id}/signer-admin/options`);
    log(who, 'DOI-NGUOI-KY', id, 'LOCAL', optBrief(o), '| DEV', optBrief(od));
    if (process.env.RAWOPT) log('RAWOPT', JSON.stringify(o.body).slice(0, 900));
    log(who, 'VIEC-CUA-TOI', id, 'LOCAL', mw.status, mwTxt.includes(`"ownerId":${id}`) || mwTxt.includes(`"docHeaderId":${id}`), '| DEV', mwDev.status, mwDevTxt.includes(`"ownerId":${id}`) || mwDevTxt.includes(`"docHeaderId":${id}`));
    if (process.env.UI !== '0') {
      await page.goto(`${BASE}/document-management/${id}`); await page.waitForTimeout(9000);
      const btns = (await page.locator('button:visible').allInnerTexts()).map((t) => t.trim()).filter(Boolean);
      const toast = (await page.locator('.p-toast-message, .p-toast-detail, [role=alert]').allInnerTexts().catch(() => [])).join(' | ').replace(/\s+/g, ' ').slice(0, 300);
      log(who, 'UI', id, 'BUTTONS=' + JSON.stringify(btns).slice(0, 300), 'TOAST=' + toast);
      await page.screenshot({ path: `${OUT}/c-${who}-${id}.png` });
    }
  }
  if (process.env.MWDUMP) for (const it of ((mw.body && mw.body.data && (mw.body.data.pending || mw.body.data.items)) || []).slice(0, 30)) log('MW', JSON.stringify(it).slice(0, 250));
};
