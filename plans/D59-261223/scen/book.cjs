// Chỉ đọc: sổ kho S21-H (Thẻ kho → In sổ) Ngăn/Lô 92148 giá 25000 qua inventory local. TAG=truoc|sau
const fs = require('fs'); const OUT = __dirname + '/../out';
const TAG = process.env.TAG || 'truoc';
module.exports = async ({ api, log }) => {
  const r = await api('GET', '/inventory/api/bin-card/book?warehouseId=92148&unitPrice=25000&fromDate=2026-12-01&toDate=2026-12-31');
  fs.writeFileSync(`${OUT}/book-${TAG}.json`, JSON.stringify(r.body, null, 2));
  log('BOOK', r.status, JSON.stringify(r.body).slice(0, 2500));
};
