// Dò lỗi ORA-01795 ở stock-card/search (Thẻ kiểm kê LT, admin_dtnn). CHỈ ĐỌC.
module.exports = async ({ api, log }) => {
  const f = { goodsCategoryId: 77, keyword: null, goodsName: null, warehouseId: null, approvalStatus: null, cardDateFrom: null, cardDateTo: null, cutoffFrom: null, cutoffTo: null };
  for (const [page, size] of [[1, 100], [4, 100], [5, 100], [6, 100], [41, 10], [45, 10], [50, 10], [60, 10], [1, 595]]) {
    const r = await api('POST', '/inventory/api/stock-card/search', { filter: f, pagination: { page, size } });
    const d = r.body && r.body.data; log('> P', page, size, r.status, d ? `n=${d.content.length} total=${d.totalElements} ids=${d.content.slice(0, 3).map((c) => c.stockCardId + ':' + c.approvalStatus)}` : JSON.stringify(r.body).slice(0, 160));
  }
  for (const st of ['DuThao', 'ChoDuyet', 'DaDuyet', 'TuChoi', 'DaHuy']) {
    const r = await api('POST', '/inventory/api/stock-card/search', { filter: { ...f, approvalStatus: st }, pagination: { page: 1, size: 1 } });
    log('> ST', st, r.status, r.body && r.body.data ? r.body.data.totalElements : JSON.stringify(r.body).slice(0, 120));
  }
};
