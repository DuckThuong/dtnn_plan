// T-389: đọc loại chứng từ BBGN từ category (DEV): có luật gridTotalsByUnit + HAS_TOTAL_ROW không
module.exports = async ({ page, api, log }) => {
  await page.waitForTimeout(3000);
  const r = await api('GET', '/category/api/doc-type/code/BBGN');
  const d = r.body?.data ?? r.body;
  const rules = JSON.stringify(d).match(/gridTotalsByUnit[^}]*}/g);
  log('status', r.status, 'có gridTotalsByUnit:', JSON.stringify(rules));
  const grids = (d.grids || []).map((g) => g.gridKey + ':' + g.hasTotalRow);
  log('grids', JSON.stringify(grids));
};
