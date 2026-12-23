module.exports = async ({ api, log }) => {
  for (const id of (process.env.IDS || '').split(',')) {
    const r = await api('GET', `/config-engine/api/business-minutes/${id}/decision-tree`); const t = r.body?.data;
    const bs = [...(t?.branches || []), ...(t?.peerRoots || []).flatMap((p) => p.branches || [])];
    log('ROOT', id, r.status, 'chain', JSON.stringify((t?.chain || []).map((c) => c.docNo)), JSON.stringify(bs.map((b) => ({ k: b.branchKey, root: b.rootDecisionNo, cur: b.currentDecisionNo, ended: b.ended }))));
  }
};
