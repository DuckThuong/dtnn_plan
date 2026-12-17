// T-449 ca E, F (chỉ đọc): decision-tree trả về → gom (nhánh, chứng từ, branchKey) để đối chiếu DB.
module.exports = async ({ api, log }) => {
  for (const id of (process.env.IDS || '36097').split(',')) {
    const r = await api('GET', `/config-engine/api/business-minutes/${id}/decision-tree`);
    const d = r.body && (r.body.data || r.body);
    log(`\n### GỐC ${id} status ${r.status} processKey ${d && d.processKey} treeKey ${d && d.treeKey} root ${d && d.rootDocHeaderId}`);
    if (!d) continue;
    log('chain:', JSON.stringify((d.chain || []).map((c) => `${c.docHeaderId}/${c.docNo}`)));
    log('peerRoots:', JSON.stringify(d.peerRoots));
    log('số nhánh:', (d.branches || []).length);
    for (const b of d.branches || []) {
      log(`-- NHÁNH unit=${b.branchUnitId} tên="${b.branchName}" keys=${Object.keys(b).join(',')}`);
      log('   decisions:', JSON.stringify((b.decisions || []).map((x) => ({ id: x.docHeaderId, no: x.docNo, kind: x.attrs && x.attrs.DECISION_KIND, issuer: x.attrs && x.attrs.ISSUING_ORG_NAME, bk: x.branchKey, open: x.branchOpening, ap: x.approvalStatus }))));
      log('   supplementary:', JSON.stringify((b.supplementaryDecisions || []).map((x) => `${x.docHeaderId}|${x.docNo}|${x.approvalStatus}|${x.branchKey || ''}`)));
      log('   readOnly/viewOnly/started/ended:', b.readOnly, b.viewOnly, b.started, b.ended, 'branchKey', b.branchKey, 'start', b.startDocHeaderId);
      log('   docs:', JSON.stringify((b.docs || []).map((x) => `${x.docHeaderId}|${x.docTypeCode}|${x.approvalStatus}|${x.branchKey || ''}`)));
    }
  }
};
