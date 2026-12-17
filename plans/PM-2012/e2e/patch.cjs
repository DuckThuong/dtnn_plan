'use strict';
// MÔ PHỎNG ở trình duyệt cấu hình SAU KHI chạy update-nhap-hang-261211-lnk-dcnb-don-gia.sql (KHÔNG ghi DEV):
//  1) render LNK: TRANSFER_PRICE visibleWhen=FALSE; UNIT_PRICE widget SELECT, defaultExpr SOURCE_FIRST(),
//     readonlyWhen METHOD NOT IN (DC), dependsOn bỏ TRANSFER_PRICE?; luật REQUIRED/SOURCE_MEMBER chuyển sang UNIT_PRICE.
//  2) field-options/batch: lựa chọn của UNIT_PRICE khi METHOD Điều chuyển = đúng nguồn TRANSFER_PRICE trên DEV (câu SQL nhánh
//     DC của script chính là câu nguồn TRANSFER_PRICE) + defaultChoice = (chỉ 1 mức giá). Hình thức khác: giữ nguồn UNIT_PRICE cũ,
//     defaultChoice = true. Đúng với kết quả SELECT so sánh cũ/mới (Ac2.java) trong BAO-CAO.md.
//  SIM=<giá>: nguồn DEV rỗng thì giả lập 1 mức giá (DEV chưa có PXK ĐC Đã duyệt cho hàng của cây mở được form tạo mới).
//  MULTI=1: thêm 1 mức giá giả (để chứng minh hành vi "nhiều giá thì cho chọn" — DEV chưa có dữ liệu nhiều giá).
const DC = ['NHAP_DCNB', 'NHAP_DCGCC'];
const fs = require('fs'), path = require('path');
const fmt = (v) => Number(v).toLocaleString('en-US');
module.exports.handle = async (route, r) => {
  const u = r.url();
  if (/business-minutes\/render\?code=LNK/.test(u)) {
    const res = await route.fetch(); const j = await res.json();
    const g = j.data.grids.find((x) => x.gridKey === 'GOODS');
    for (const c of g.cols) {
      if (c.fieldKey === 'TRANSFER_PRICE') { c.visibleWhen = 'FALSE'; c.isRequired = false; }
      if (c.fieldKey === 'UNIT_PRICE') {
        c.widget = 'SELECT'; c.defaultExpr = 'SOURCE_FIRST()';
        c.readonlyWhen = "METHOD NOT IN ('NHAP_DCNB','NHAP_DCGCC')";
        c.dependsOn = 'DECISION_NO,CONTRACT_NO?,WAREHOUSE_ID?,GOODS_ID,METHOD';
      }
    }
    for (const rl of j.data.rules || []) if (rl.gridKey === 'GOODS' && rl.fieldKey === 'TRANSFER_PRICE') rl.fieldKey = 'UNIT_PRICE';
    fs.writeFileSync(path.join(__dirname, 'render-patched.json'), JSON.stringify(j));
    await route.fulfill({ response: res, json: j });
    return true;
  }
  if (/field-options\/batch/.test(u) && r.method() === 'POST') {
    const body = JSON.parse(r.postData() || '{}');
    const idx = []; (body.items || []).forEach((it, i) => { if (it.gridKey === 'GOODS' && it.fieldKey === 'UNIT_PRICE') idx.push(i); });
    if (!idx.length) return false;
    const isDc = (it) => DC.includes((it.params || {}).METHOD);
    const sent = JSON.parse(JSON.stringify(body));
    for (const i of idx) if (isDc(sent.items[i])) sent.items[i].fieldKey = 'TRANSFER_PRICE';
    const res = await route.fetch({ postData: JSON.stringify(sent) }); const j = await res.json();
    for (const i of idx) {
      const d = j.data[i]; d.fieldKey = 'UNIT_PRICE';
      let opts = (d.options || []).filter((o) => o.value !== null && o.value !== undefined && o.value !== '');
      if (isDc(body.items[i]) && process.env.SIM && !opts.length) opts = [{ value: process.env.SIM, label: fmt(process.env.SIM) }];
      if (isDc(body.items[i]) && process.env.MULTI && opts.length) opts = opts.concat([{ value: String(Number(opts[0].value) + 5000), label: fmt(Number(opts[0].value) + 5000) + ' (giả lập)' }]);
      const one = opts.length === 1;
      d.options = opts.map((o) => ({ ...o, label: o.label || fmt(o.value), defaultChoice: isDc(body.items[i]) ? one : true }));
      console.log('OPT UNIT_PRICE', JSON.stringify(body.items[i].params), '=>', JSON.stringify(d.options));
    }
    await route.fulfill({ response: res, json: j });
    return true;
  }
  return false;
};
