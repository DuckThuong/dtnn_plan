// Chỉ đọc: cờ cancelLocked (GET chi tiết + row-flags) của 38554 (bản thay thế, EXTERNAL) và 36629 (bản cũ); mở màn Quản lý văn bản xem nút Hủy.
const fs = require('fs'); const OUT = __dirname + '/../out';
const TAG = process.env.TAG || 'a';
module.exports = async ({ page, api, log, BASE }) => {
  for (const id of [38554, 36629]) {
    const g = await api('GET', `/config-engine/api/business-minutes/${id}`);
    const d = g.body && g.body.data;
    fs.writeFileSync(`${OUT}/doc-${id}-${TAG}.json`, JSON.stringify(g.body, null, 2));
    log('GET', id, g.status, d && JSON.stringify({ no: d.docNo, ap: d.approvalStatus, cancelLocked: d.cancelLocked, cancelUser: d.cancelUser, mode: d.signSubmitMode, readOnly: d.readOnlyRecord }));
  }
  const rf = await api('POST', '/config-engine/api/business-minutes/row-flags', [38554, 36629]);
  log('row-flags', rf.status, String(JSON.stringify(rf.body)).slice(0, 600));
  if (process.env.UI !== '0') {
    await page.goto(BASE + '/document-management/38554/view');
    await page.waitForTimeout(12000);
    await page.screenshot({ path: `${OUT}/d59a-qd-410-view-${TAG}.png`, fullPage: true });
    const btns = await page.locator('button').allInnerTexts();
    log('BUTTONS', JSON.stringify(btns.map((b) => b.trim()).filter(Boolean)));
    log('HAS Hủy', btns.some((b) => /Hủy/.test(b)));
    log('TEXT', (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 1200));
  }
};
