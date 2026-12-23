// Chỉ đọc: tra cứu lịch sử biến động hàng (inventory local) cho Ngăn/Lô 92185 hàng 1515 (Muối) + ảnh màn FE. TAG=truoc|sau
const fs = require('fs'); const OUT = __dirname + '/../out'; fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'truoc';
module.exports = async ({ page, api, log, BASE }) => {
  const filters = [{ warehouseId: 92185, goodsId: 1515 }, { keyword: '309/QĐ-DTNN' }, { keyword: '410/QĐ-CDTNN' }].filter((f) => f.keyword !== '');
  for (const f of filters) {
    const r = await api('POST', '/inventory/api/stock-movement-lookup/search', { filter: f, pagination: { page: 1, size: 50 } });
    const d = r.body && r.body.data; const rows = (d && (d.content || d.items || d.data || d)) || [];
    fs.writeFileSync(`${OUT}/lookup-${TAG}-${Object.values(f).join('_').replace(/[\/\s]/g, '-')}.json`, JSON.stringify(r.body, null, 2));
    log('LOOKUP', JSON.stringify(f), r.status, Array.isArray(rows) ? rows.length : JSON.stringify(d).slice(0, 300));
    if (Array.isArray(rows)) for (const x of rows) log('  ', JSON.stringify(x).slice(0, 400));
  }
  await page.goto(BASE + '/lookup/tra-cuu-lich-su-bien-dong-hang');
  await page.waitForTimeout(8000);
  const kw = process.env.UIKW || '309/QĐ-DTNN';
  const box = page.locator('input[placeholder*="ìm"], input[type="search"], input[placeholder*="Tìm"]').first();
  if (await box.count()) { await box.fill(kw); await box.press('Enter'); await page.waitForTimeout(6000); }
  await page.screenshot({ path: `${OUT}/ui-lich-su-${TAG}.png`, fullPage: true });
  log('UI text', (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 1500));
};
