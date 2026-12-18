// T-442: chỉ đọc — đối chiếu Kết thúc (thực nhập) theo nhánh. CHK=qdId:branchUnitId,...
module.exports = async ({ log, api }) => {
  for (const c of (process.env.CHK || '').split(',').filter(Boolean)) {
    const [id, unit] = c.split(':');
    const r = await api('GET', `/config-engine/api/business-minutes/${id}/finish-execution/check${unit ? '?branchUnitId=' + unit : ''}`);
    log('CHECK', c, r.status, JSON.stringify(r.body && (r.body.data !== undefined ? r.body.data : r.body)).slice(0, 1500));
  }
};
