module.exports = async ({ api, log }) => {
  const r = await api('GET', '/config-engine/api/business-minutes/render?code=QDNH&method=NHAP_DCNB&direction=IMPORT');
  const d = r.body.data || r.body;
  log('sections', JSON.stringify((d.sections||[]).map(s=>[s.code||s.sectionCode,s.title||s.label,s.visibleWhen])));
  for (const g of d.grids||[]) log('GRID', g.gridCode||g.code, g.title||g.label, 'visibleWhen=', g.visibleWhen, '| cols:', (g.columns||g.fields||[]).map(c=>`${c.fieldKey||c.colKey}${c.isRequired?'*':''}[${c.widget}]`).join(','));
  log('RULES', JSON.stringify(d.rules).slice(0,3000));
};
