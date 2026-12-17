// D7: tạo BBXNKL mới qua menu (QĐ 1311/QĐ-CC-HN, Lương thực / Điều chuyển nội bộ), bấm Lưu khi SAVE=1. Ghi mọi request ghi + response.
module.exports = async ({ page, log, BASE }) => {
  const out = process.env.OUT;
  const writes = [];
  page.on('response', async (r) => {
    const q = r.request();
    if (q.method() !== 'GET' && /\/api\//.test(r.url()) && !/(search|ref-links|row-flags|field-options|render|lookup|options|preview)/.test(r.url())) {
      let t = ''; try { t = (await r.text()).slice(0, 1500); } catch {}
      writes.push(`${q.method()} ${r.url().replace(BASE, '').split('?')[0]} -> ${r.status()} ${t}`);
    }
  });
  const click = async (loc) => { await loc.click(); await page.waitForTimeout(3000); };
  await page.goto(BASE + '/');
  await page.getByText('Quản lý nhập hàng', { exact: true }).first().waitFor({ timeout: 150000 }); await page.waitForTimeout(3000);
  await click(page.getByText('Quản lý nhập hàng', { exact: true }).first());
  await click(page.getByText('Nhập hàng', { exact: true }).first());
  await click(page.getByText('Lương thực', { exact: true }).first());
  await click(page.getByText('Điều chuyển nội bộ', { exact: true }).first());
  const qd = process.env.QD || '1311/QĐ-CC-HN';
  const search = page.locator('input[placeholder*="Tìm kiếm"]').first();
  if (!(await page.getByText(qd, { exact: true }).count()) && (await search.count())) { await search.fill(qd); await search.press('Enter'); await page.waitForTimeout(5000); }
  await click(page.getByText(qd, { exact: true }).first());
  await page.getByText('Tiến trình nhập hàng').first().waitFor({ timeout: 120000 }); await page.waitForTimeout(6000);
  await click(page.locator('button[aria-label="Thêm mới BB xác nhận KL CVHT"]').first());
  await page.getByText('Đang xử lý').first().waitFor({ state: 'hidden', timeout: 90000 }).catch(() => {}); await page.waitForTimeout(8000);
  log('FORM URL', page.url().replace(BASE, ''));
  {
    const hd = page.locator('xpath=//label[contains(normalize-space(.),"Số hợp đồng dịch vụ")]/following::p-select[1]');
    await hd.click({ force: true }); await page.waitForTimeout(2500);
    const hdo = await page.locator('[role=option]').allInnerTexts(); log('HĐ options', JSON.stringify(hdo));
    if (process.env.HD) { await page.locator('[role=option]').filter({ hasText: process.env.HD }).first().click(); await page.waitForTimeout(3000); } else await page.keyboard.press('Escape');
    log('HĐ chọn', await hd.innerText());
  }
  await page.getByPlaceholder('Nhập nội dung công việc').fill('[T-426 D7] E2E người lập tự Gửi/Phê duyệt'); await page.waitForTimeout(500);
  const dateIn = page.locator('xpath=//label[contains(normalize-space(.),"Ngày lập biên bản")]/following::input[1]');
  await dateIn.click(); await dateIn.fill('17/12/2026'); await dateIn.press('Enter'); await page.keyboard.press('Escape'); await page.waitForTimeout(1500);
  log('Ngày lập =', await dateIn.inputValue());
  await page.getByText('Chọn Đơn vị/vị trí lưu kho', { exact: true }).first().click({ timeout: 15000 }); await page.waitForTimeout(5000);
  const ks = page.locator('input[placeholder*="Tìm điểm kho"]');
  log('ô tìm kho', await ks.count());
  if (process.env.KHO) { await ks.fill(process.env.KHO); await page.waitForTimeout(3000); }
  await page.screenshot({ path: out + '/d7-kho-popup.png' });
  const khoOpts = await page.evaluate(() => [...document.querySelectorAll('[role=dialog] *')].filter(e => e.children.length === 0 && e.textContent.trim().length > 3).map(e => e.textContent.trim()).slice(0, 40));
  log('KHO popup text', JSON.stringify(khoOpts));
  if (process.env.KHO_PICK) { await page.getByText(new RegExp(process.env.KHO_PICK + '\$')).last().click(); await page.waitForTimeout(4000); }
  const benA = page.locator('xpath=//label[contains(normalize-space(.),"Bên A — Họ tên")]/following::p-select[1]');
  await benA.click({ force: true }); await page.waitForTimeout(3000);
  const aOpts = await page.locator('[role=option]').allInnerTexts(); log('Bên A options', JSON.stringify(aOpts));
  if (aOpts.length) { await (process.env.BENA ? page.locator('[role=option]').filter({ hasText: process.env.BENA }).first() : page.locator('[role=option]').first()).click(); await page.waitForTimeout(2000); }
  await page.getByText('Thêm dòng', { exact: true }).first().click(); await page.waitForTimeout(3000);
  const row = page.locator('table').first().locator('tbody tr').first();
  log('ROW', (await row.innerText()).replace(/\s+/g, ' '), 'inputs', await row.locator('input').count(), 'selects', await row.locator('p-select').count());
  const ins = row.locator('input:not([readonly]):not([disabled])');
  await ins.first().fill('Boc xep gao E2E'); await page.waitForTimeout(500);
  if (await row.locator('p-select').count()) { await row.locator('p-select').first().click({ force: true }); await page.waitForTimeout(2500); await page.locator('[role=option]').first().click(); await page.waitForTimeout(1500); }
  await ins.last().fill('100'); await ins.last().press('Tab'); await page.waitForTimeout(1500);
  log('ROW sau', (await row.innerText()).replace(/\s+/g, ' '));
  await page.setViewportSize({ width: 1600, height: 2300 }); await page.waitForTimeout(1500);
  await page.screenshot({ path: out + '/d7-1-form-truoc-luu.png' });
  if (process.env.SAVE === '1') {
    const sv = page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }); log('nút Lưu', await sv.count()); await sv.first().scrollIntoViewIfNeeded(); await sv.first().click({ force: true, timeout: 15000 }); await page.waitForTimeout(3000);
    await page.waitForTimeout(10000);
    await page.screenshot({ path: out + '/d7-2-sau-luu.png' });
    log('URL sau lưu', page.url().replace(BASE, ''));
    log('TOAST/ERR', JSON.stringify(await page.locator('.p-toast-message, .p-message, [class*=error]').allInnerTexts()));
  }
  log('WRITES\n' + writes.join('\n'));
};






