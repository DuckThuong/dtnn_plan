module.exports = async ({ api, log }) => {
  const r = await api('GET', '/config-engine/api/business-minutes/render?code=QDNH&method=NHAP_DCNB&direction=IMPORT');
  const d = r.body.data || r.body;
  const g = d.grids.find(x => /nội bộ Chi/.test(x.visibleWhen||''));
  log('GRIDKEYS', Object.keys(g).join(','));
  log(JSON.stringify(g).slice(0, 4500));
  log('RULES-IT', JSON.stringify(d.rules.filter(x => /INTERNAL|BRANCH|ISSUING/.test(JSON.stringify(x)) && !/ACCESS_SCOPE|SOURCE_MEMBER/.test(x.ruleKind))).slice(0, 2500));
};
