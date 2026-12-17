// T-389: xem cấu trúc JSON chứng từ 37398 (chỉ đọc) để biết chỗ đặt ĐVT hàng 2
module.exports = async ({ page, api, log }) => {
  await page.waitForTimeout(2000);
  const r = await api('GET', '/config-engine/api/business-minutes/37398?includeDocument=false');
  const s = JSON.stringify(r.body);
  log('len', s.length, 'status', r.status);
  const d = r.body.data || r.body; log(Object.keys(d).join(','), '|', JSON.stringify(d.grids || d.gridRows || '').slice(0, 900));
};
