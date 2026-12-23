// Chỉ đọc (ghi bị harness chặn): mở 410/QĐ-CDTNN (38554) trên cây tiến trình, xem nút Hủy văn bản.
// MOD=1: đối chứng — sửa riêng trong trình duyệt cờ cancelLocked=false của GET chi tiết để chứng minh nút Hủy phụ thuộc cờ BE.
const fs = require('fs'); const OUT = __dirname + '/../out';
const TAG = process.env.MOD === '1' ? 'doi-chung-cancelLocked-false' : 'that';
module.exports = async ({ page, log, BASE }) => {
  const seen = [];
  await page.route(/\/config-engine\/api\/business-minutes\/38554(\?|$)/, async (route) => {
    const u = new URL(route.request().url());
    const resp = await route.fetch({ url: process.env.CE_LOCAL + u.pathname.replace(/^\/config-engine/, '') + u.search });
    const j = await resp.json();
    seen.push({ url: u.pathname + u.search, cancelLocked: j.data && j.data.cancelLocked, readOnly: j.data && j.data.readOnlyRecord, cancelUser: j.data && j.data.cancelUser });
    if (process.env.MOD === '1' && j.data) j.data.cancelLocked = false;
    return route.fulfill({ response: resp, json: j });
  });
  const url = process.env.URL || '/document-dynamic/menu/NHAP_HANG_QT/38554?docCode=QDNH&mode=view&goods=MUOI&method=NHAP_CLKK_DK';
  await page.goto(BASE + url);
  await page.waitForTimeout(12000);
  if (process.env.CLICK !== '0') { await page.getByText('(410/QĐ-CDTNN)').first().click().catch((e) => log('click fail', e.message)); await page.waitForTimeout(12000); }
  await page.screenshot({ path: `${OUT}/d59a-410-${TAG}.png`, fullPage: true });
  const btns = (await page.locator('button').allInnerTexts()).map((b) => b.trim()).filter(Boolean);
  log('GET 38554 (BE local) =', JSON.stringify(seen));
  log('BUTTONS', JSON.stringify(btns));
  log('HAS Hủy văn bản', btns.some((b) => /Hủy văn bản|^Hủy$/.test(b)));
  log('TEXT', (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 900));
};
