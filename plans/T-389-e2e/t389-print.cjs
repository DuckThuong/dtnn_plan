// T-389 AC-2: bản in BBGN từ dữ liệu 37398 qua BE local /render-preview (không ghi DB). ID=id chứng từ, MOCK_UOM=ĐVT hàng 2 (bỏ trống = giữ nguyên)
const fs = require('fs');
module.exports = async ({ page, api, log }) => {
  await page.waitForTimeout(2000);
  const id = process.env.ID || '37398'; const tag = process.env.TAG || 'AC2';
  const r = await api('GET', `/config-engine/api/business-minutes/${id}?includeDocument=false`);
  const d = JSON.parse(JSON.stringify(r.body.data || r.body));
  if (process.env.MOCK_UOM) {
    let n = 0;
    const walk = (o) => { if (Array.isArray(o)) { if (o.length >= 2 && o.every((x) => x && typeof x === 'object' && 'UOM' in x && 'ACTUAL_QTY' in x)) { o[1].UOM = process.env.MOCK_UOM; n++; } o.forEach(walk); } else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
    walk(d.gridAttrs); log('đổi ĐVT hàng 2 ->', process.env.MOCK_UOM, 'số lưới đổi', n);
  }
  const p = await api('POST', '/config-engine/api/business-minutes/render-preview', d);
  log('render-preview status', p.status, p.type, 'bytes', p.buf.length);
  fs.writeFileSync(`${__dirname}/${tag}-ban-in.pdf`, p.buf);
};
