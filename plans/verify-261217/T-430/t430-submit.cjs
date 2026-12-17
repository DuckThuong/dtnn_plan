// T-430: chọn Thủ kho ở popup (PUT signers) rồi Gửi duyệt INTERNAL; ghi trạng thái + chữ ký + chuỗi bước.
module.exports = async ({ api, log }) => {
  const CE = '/config-engine/api'; const id = Number(process.env.NEW_ID);
  const call = async (m, p, b) => { const r = await api(m, CE + p, b); return { status: r.status, j: r.body }; };
  const keeper = process.env.KEEPER || 'thukho_kv3';
  const sv = await call('PUT', `/business-minutes/${id}/signers`, { BKCH_k2: keeper });
  log('SIGNERS', sv.status, JSON.stringify(sv.j).slice(0, 300));
  const p = await call('GET', `/business-minutes/${id}/signer-plan`);
  for (const st of (p.j.data.steps || [])) log('STEP', st.stepKey, st.stepName, st.signRole, 'chosen=' + st.chosenUsername, 'default=' + st.defaultUsername, st.error ? 'error=' + st.error : '');
  const s = await call('PUT', `/business-minutes/${id}/submit`, { signSubmitMode: 'INTERNAL' });
  log('SUBMIT INTERNAL', s.status, JSON.stringify(s.j).slice(0, 500));
  const g = await call('GET', `/business-minutes/${id}`); const d = g.j.data;
  log('SAU', d.docNo, 'approvalStatus=' + d.approvalStatus, 'mode=' + d.signSubmitMode, 'SUP_NAME=' + (d.attrs.SUPERVISOR_NAME ?? null), 'sigs=' + JSON.stringify((d.signatures || []).map((x) => x.signRole + ':' + x.signedBy)));
  const mw = await call('POST', '/my-work/search', { filter: {}, pagination: { page: 1, size: 5 } }); log('MYWORK', mw.status);
};
