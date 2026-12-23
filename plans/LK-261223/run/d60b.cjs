// D60 — đếm thẻ lô hàng toàn phạm vi theo từng loại hàng (không lọc ngày, không lọc kho) qua BE local. CHỈ ĐỌC.
module.exports = async ({ api, log }) => {
  for (const id of [77, 79, 33]) {
    const r = await api('POST', '/inventory/api/lot-card/search', { filter: { goodsCategoryId: id }, pagination: { page: 1, size: 5 } });
    const d = r.body && r.body.data;
    log('> CAT', id, 'status', r.status, 'total', d && d.totalElements, 'first', JSON.stringify((d && d.content || []).slice(0, 2).map((c) => ({ lot: c.lotName, kp: c.keeperName }))));
  }
  const r = await api('POST', '/inventory/api/lot-card/search', { filter: { goodsCategoryId: 79, warehouseId: 1483 }, pagination: { page: 1, size: 5 } });
  log('> LOT1483 MUOI', r.status, JSON.stringify(r.body && r.body.data).slice(0, 300));
};
