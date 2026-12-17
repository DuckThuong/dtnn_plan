// T-427 — In sổ (Thẻ kho) qua menu, CHỈ ĐỌC (harness chặn ghi). LOC = tên Lô, PRICE = nhãn đơn giá.
module.exports = async ({ page, log }) => {
  const OUT = process.env.OUT; const LOC = process.env.LOC || 'VT.N_Lô'; const PRICE = process.env.PRICE || '10.000';
  const net = [];
  page.on('response', async (r) => { const u = r.url(); if (/bin-card\/(book|print-info)/.test(u)) { let t = ''; try { t = await r.text(); } catch {} net.push({ url: u.replace(/^.*\/api\//, ''), status: r.status(), body: t.slice(0, 800) }); } });
  // Lô chưa có thẻ Đã duyệt nên book-prices rỗng: GIẢ LẬP riêng danh sách đơn giá; request /book đi BE thật.
  await page.route('**/bin-card/book-prices**', r => r.fulfill({ json: { status: 200, data: [10000] } }));
  await page.waitForTimeout(4000);
  await page.getByText('Lưu kho', { exact: true }).first().click(); await page.waitForTimeout(1200);
  await page.getByText('Sổ kho/Thẻ kho', { exact: true }).first().click(); await page.waitForTimeout(5000);
  if (process.env.TAB) { await page.getByRole('button', { name: process.env.TAB }).first().click(); await page.waitForTimeout(3000); }
  await page.getByRole('button', { name: /In sổ/ }).first().click(); await page.waitForTimeout(2500);
  await page.locator('#bookLocation').locator('xpath=ancestor::*[contains(@class,"p-treeselect")][1]').click(); await page.waitForTimeout(1200);
  const filt = page.locator('.p-treeselect-overlay input, .p-treeselect-panel input').first();
  if (await filt.count()) { await filt.fill(LOC); await page.waitForTimeout(1500); }
  const labs = page.locator('.p-tree-node-label, .p-treenode-label'); const all = await labs.allInnerTexts(); log('> TREE-LABELS', JSON.stringify(all.slice(0, 20)));
  const idx = all.findIndex(t => t.trim().endsWith(LOC)); if (idx < 0) throw new Error('khong thay nut ' + LOC); await labs.nth(idx).click();
  await page.waitForTimeout(2500);
  if (!(await page.locator('label[for=bookUnitPrice] ~ * , #bookUnitPrice').allInnerTexts()).join('').includes(PRICE)) await page.locator('#bookUnitPrice').locator('xpath=ancestor::*[contains(@class,"p-select")][1]').click(); await page.waitForTimeout(800);
  const op = page.getByRole('option', { name: PRICE, exact: true }).first(); if (await op.count()) await op.click(); await page.waitForTimeout(800);
  await page.getByRole('button', { name: /Xem/ }).last().click();
  for (let i = 0; i < 20 && !net.some(n => /book\?/.test(n.url)); i++) await page.waitForTimeout(1000);
  await page.waitForTimeout(2000);
  const sheet = page.locator('.bin-card-sheet').first();
  const txt = (await sheet.count()) ? (await sheet.innerText()) : '';
  log('> SHEET-QHNS', JSON.stringify((txt.match(/Mã QHNS:[^\n]*/) || [''])[0]));
  log('> SHEET-SOTRANG', JSON.stringify((txt.match(/[^\n]*(trang|Số tờ)[^\n]*/g) || []).slice(0, 4)));
  log('> SHEET-HEAD', JSON.stringify(txt.slice(0, 500)));
  await page.screenshot({ path: `${OUT}/book-1.png`, fullPage: true });
  for (const n of net) log('> NET', n.status, n.url, n.body.slice(0, 500));
};
