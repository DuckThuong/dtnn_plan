// T-424 E2E vong 2 - D29/D30 (BE local co anh xa TAM LT->01, MUOI->04; khong commit). Chi doc.
const path = require('path');
const fs = require('fs');
module.exports = async ({ page, log, BASE }) => {
  const out = (n) => path.join(__dirname, n);
  let reqBody = null, auth = null;
  page.on('request', (r) => { if (/lot-card\/search/.test(r.url())) { reqBody = r.postData(); } const h = r.headers().authorization; if (h) auth = h; });
  await page.goto(BASE + '/storage/the-lo-hang');
  await page.locator('app-process-context-bar').waitFor({ timeout: 120000 });
  await page.waitForTimeout(4000);
  for (const id of ['lotCardFromDate', 'lotCardToDate']) { await page.locator('#' + id).fill(''); await page.keyboard.press('Escape'); }
  const result = {};
  for (const [name, shot, key] of [['Lương thực và thực phẩm thiết yếu', 'e2e-d29-luong-thuc.png', 'LT'], ['Muối trắng', 'e2e-d30-muoi.png', 'MUOI']]) {
    await page.getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(1500);
    const w = page.waitForResponse((r) => /lot-card\/search/.test(r.url()), { timeout: 90000 });
    await page.locator('.lot-card-list__filter-actions button[type=submit]').click();
    const resp = await w; await page.waitForTimeout(2500);
    log('CAT', name, 'status', resp.status(), '=>', (await page.locator('.lot-card-list__count').innerText()).replace(/\s+/g, ' '));
    log('HEADERS', JSON.stringify((await page.locator('table thead th').allInnerTexts()).map((h) => h.trim())));
    await page.screenshot({ path: out(shot), fullPage: true });
    // Lay toan bo lo (size lon) qua chinh request UI
    let all = null;
    try {
      const body = JSON.parse(reqBody); let rows = []; let st = 0, total;
      for (let p = 1; p <= 10; p++) {
        body.pagination = { ...(body.pagination || {}), size: 100, page: p };
        const r = await page.evaluate(async ({ url, body, auth }) => { const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', authorization: auth }, body: JSON.stringify(body) }); let j = null; try { j = await r.json(); } catch (e) {} return { status: r.status, j }; }, { url: BASE + '/inventory/api/lot-card/search', body, auth });
        st = r.status; const d = r.j && (r.j.data || r.j); total = d && d.totalElements; const c = (d && d.content) || []; rows = rows.concat(c);
        if (!c.length || rows.length >= (total || 0)) break;
      }
      all = { status: st, rows, total };
    } catch (e) { log('ALL FAIL', e.message.split('\n')[0]); }
    if (all) {
      const rows = all.rows;
      log('ALL status', all.status, 'rows', rows.length, 'total', all.total);
      result[key] = rows.map((x) => ({ key: x.key, warehouseId: x.warehouseId, branchKey: x.branchKey, processKey: x.processKey, siteName: x.siteName, buildingName: x.buildingName, compartmentName: x.compartmentName, lotName: x.lotName, goodsName: x.goodsName, goodsSpec: x.goodsSpec, decisionNo: x.decisionNo, sourceDocNo: x.sourceDocNo, keeperName: x.keeperName }));
    }
  }
  fs.writeFileSync(out('e2e-d29-d30-data.json'), JSON.stringify(result, null, 1), 'utf8');
};
