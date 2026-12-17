// T-389 AC-1/AC-2: mở BBGN qua menu (chỉ đọc, KHÔNG lưu). Env: GOODS, METHOD, QD, DOC, TAG, PRINT=1
const fs = require('fs');
module.exports = async ({ page, log, BASE }) => {
  const out = __dirname; const doc = process.env.DOC || 'BBGN/0010/2026/CC-KV3'; const tag = process.env.TAG || 'AC1';
  const goods = process.env.GOODS || 'Muối'; const method = process.env.METHOD || 'Nhập theo kế hoạch'; const qd = process.env.QD || '03/QĐ-CC-KV3';
  const click = async (loc) => { await loc.click(); await page.waitForTimeout(3000); };
  await page.setViewportSize({ width: 1600, height: 1000 });
  if (process.env.MOCK_UOM) {
    await page.route(/business-minutes\/(37398\?|render\?code=BBGN&id=37398)/, async (route) => {
      const resp = await route.fetch({ url: process.env.CE_LOCAL + new URL(route.request().url()).pathname.replace(/^\/config-engine/, '') + new URL(route.request().url()).search });
      const j = await resp.json(); const d = j.data || j; let n = 0;
      const walk = (o) => { if (Array.isArray(o)) { if (o.length >= 2 && o.every((x) => x && typeof x === 'object' && 'UOM' in x && 'ACTUAL_QTY' in x)) { o[1].UOM = process.env.MOCK_UOM; n++; } o.forEach(walk); } else if (o && typeof o === 'object') Object.values(o).forEach(walk); }; walk(d); const g = null; log('GOODS shape:', JSON.stringify(g).slice(0, 300)); if (Array.isArray(g)) { for (const a of g) { if (String(a.fieldKey ?? a.FIELD_KEY).toUpperCase() === 'UOM' && Number(a.rowNo ?? a.ROW_NO) === 2) { a.value = process.env.MOCK_UOM; n++; } } if (!n && g[1]) { for (const k of Object.keys(g[1])) { if (k.toUpperCase() === 'UOM') { g[1][k] = process.env.MOCK_UOM; n++; } } } }
      log('MOCK: đổi ĐVT hàng 2 ->', process.env.MOCK_UOM, 'số ô đổi', n, );
      await route.fulfill({ response: resp, json: j });
    });
  }  await page.goto(BASE + '/');
  await page.getByText('Quản lý nhập hàng', { exact: true }).first().waitFor({ timeout: 120000 });
  await page.waitForTimeout(3000);
  await click(page.getByText('Quản lý nhập hàng', { exact: true }).first());
  await click(page.getByText('Nhập hàng', { exact: true }).first());
  await click(page.getByText(goods, { exact: true }).first());
  await click(page.getByText(method, { exact: true }).first());
  const search = page.locator('input[placeholder*="Tìm kiếm"]').first();
  if (!(await page.getByText(qd, { exact: true }).count()) && (await search.count())) { await search.fill(qd); await search.press('Enter'); await page.waitForTimeout(5000); }
  await click(page.getByText(qd, { exact: true }).first());
  await page.getByText('Tiến trình nhập hàng').first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(6000);
  const tree = page.locator('cdtnn-process-tree').first();
  log('CÂY:', (await tree.innerText()).split('\n').filter((l) => /BB giao nhận|BBGN/.test(l)).join(' | '));
  await click(tree.getByText('BB giao nhận', { exact: true }).first());
  await click(tree.getByText(doc, { exact: false }).first());
  await page.getByText('Xem văn bản').first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(8000);
  const rows = await page.evaluate(() => [...document.querySelectorAll('tr')].map((r) => r.innerText.replace(/\s+/g, ' ').trim()).filter((t) => /Cộng|Đơn vị tính|Muoi/i.test(t)).slice(0, 40));
  log('HÀNG LƯỚI:', JSON.stringify(rows, null, 1));
  const lines = (await page.locator('body').innerText()).split('\n').filter((l) => /Cộng|·/.test(l));
  log('DÒNG Cộng/·:', JSON.stringify(lines));
  await page.setViewportSize({ width: 1600, height: 3000 }); await page.waitForTimeout(2000);
  await page.screenshot({ path: `${out}/${tag}-form-0.png`, fullPage: true });
  await page.setViewportSize({ width: 1600, height: 1000 });
};
