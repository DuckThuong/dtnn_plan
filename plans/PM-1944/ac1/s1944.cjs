// PM-1944 AC-1: phiếu PNK 37391 — BE local (CE_LOCAL), chỉ đọc. node dev.cjs <user> <pass> <this file>
const fs = require('fs');
const OUT = __dirname;
module.exports = async function r({ page, api, log, BASE }) {
  const id = process.env.DOC || '37391';
  // (a) Đúng dữ liệu nút "Xem văn bản" nhận (business-minutes/{id}?includeDocument=true)
  const a = await api('GET', '/config-engine/api/business-minutes/' + id + '?includeDocument=true');
  const d = a.body?.data;
  log('VIEW', a.status, d?.approvalStatus, d?.signSubmitMode, d?.document?.fileName);
  if (d?.document?.base64Content) fs.writeFileSync(OUT + '/' + id + '-xem-van-ban.' + (d.document.fileName || 'x.pdf').split('.').pop(), Buffer.from(d.document.base64Content, 'base64'));
  // (b) Mẫu in hiện tại, chưa ký (không đụng tệp đã ký gốc)
  const b = await api('GET', '/config-engine/api/business-minutes/' + id + '/render-current-template');
  log('CURTPL', b.status, b.type, b.buf?.length);
  if (b.status === 200) fs.writeFileSync(OUT + '/' + id + '-mau-hien-tai.pdf', b.buf);
  else log('CURTPL body', b.buf?.toString('utf8').slice(0, 400));
  // (c) Màn xem phiếu (FE, /config-engine đi BE local)
  if (process.env.UI === '1') {
    await page.goto(BASE + '/document–dynamic/menu/NHAP_HANG_QT/' + id + '?docCode=PNK&mode=view&goods=MUOI&method=NHAP_DCNB&treeRoot=37331');
    await page.waitForTimeout(25000);
    await page.screenshot({ path: OUT + '/' + id + '-man-xem.png', fullPage: false });
  }
};

