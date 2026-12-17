// T-449 ca D: tạo QĐ ĐCNB Vật tư [T447-D] qua FORM (Căn cứ quản lý hàng → Thêm mới), tài khoản Chi cục III. Chỉ bấm "Lưu" (Dự thảo).
const fs = require('fs');
const pickIn = async (page, scope, text, log, tag) => {
  await scope.locator('.p-select-label, [role=combobox]').first().click({ timeout: 10000 }); await page.waitForTimeout(1500);
  const opts = (await page.locator('.p-select-option, li[role=option]').allInnerTexts()).map(s => s.trim());
  if (tag) log('OPT', tag, JSON.stringify(opts.slice(0, 12)));
  const o = text ? page.locator('.p-select-option, li[role=option]').filter({ hasText: text }).first() : page.locator('.p-select-option, li[role=option]').first();
  await o.click(); await page.waitForTimeout(2500);
};
const field = (page, label) => page.locator('.document-management-detail__field, div.cmm-form-group').filter({ has: page.locator('label', { hasText: label }) }).first();
module.exports = async ({ page, log, BASE }) => {
  const posts = [];
  page.on('response', async (r) => { const q = r.request(); if (q.method() !== 'GET' && /config-engine\/api/.test(r.url())) { let b = ''; try { b = (await r.text()).slice(0, 400); } catch {} posts.push(q.method() + ' ' + r.url().replace(BASE, '') + ' ' + r.status() + ' ' + b.replace(/\s+/g, ' ')); } });
  // Chặn mọi đường kết thúc bằng các thao tác không được phép (cả khi Write=1)
  await page.route(/\/(submit|save-and-submit|approve|reject|cancel|start|finish|start-execution|finish-execution)(\?.*)?$/i, (route) => { log('CHẶN THÊM', route.request().method(), route.request().url().replace(BASE, '')); return route.abort(); });
  await page.goto(BASE + '/document-management/create', { waitUntil: 'domcontentloaded' });
  await page.getByText('Loại hàng', { exact: false }).first().waitFor({ timeout: 180000 }); await page.waitForTimeout(6000);
  await pickIn(page, field(page, 'Loại hàng'), 'Vật tư', log);
  await pickIn(page, field(page, 'Hình thức'), 'Điều chuyển nội bộ', log);
  await pickIn(page, field(page, 'Phân loại'), 'Quyết định', log);
  await pickIn(page, field(page, 'Loại văn bản'), 'QĐ điều chuyển nội bộ Chi cục', log);
  const dp = page.locator('input[id^="cmm-dpk"]').first(); await dp.click(); await dp.fill('17/12/2026'); await dp.press('Enter'); await dp.press('Tab'); await page.waitForTimeout(1000);
  await page.locator('textarea').first().fill('[T447-D] E2E D9 ca D: QĐ ĐCNB Vật tư, đơn vị ban hành = Chi cục KV3'); await page.waitForTimeout(500);
  await page.getByRole('button', { name: /Thêm dòng/ }).click(); await page.waitForTimeout(2500);
  const row = page.locator('table').filter({ hasText: 'Tên điểm kho' }).locator('tbody tr').first();
  log('ĐIỂM KHO dòng 1:', (await row.locator('td').nth(1).innerText()).trim(), '| số ô chọn trong dòng:', await row.locator('cmm-select').count(), '| input:', await row.locator('input').count());
  await pickIn(page, row.locator('cmm-select').nth(0), null, log, 'Tên hàng');
  await pickIn(page, row.locator('cmm-select').nth(1), 'Đến', log, 'Đi/Đến');
  const qty = row.locator('input').first(); await qty.click(); await qty.fill('1'); await qty.press('Tab'); await page.waitForTimeout(1000);
  log('FORM', JSON.stringify(await page.evaluate(() => ({ sel: [...document.querySelectorAll('.p-select-label')].map(e => e.innerText.trim()), row: [...document.querySelectorAll('table')].find(t=>/Tên điểm kho/.test(t.innerText))?.querySelector('tbody tr')?.innerText.replace(/\s+/g, ' ') }))));
  await page.screenshot({ path: __dirname + '/d-truoc-luu.png', fullPage: true });
  const btn = page.getByRole('button', { name: /^\s*Lưu\s*$/ }); await page.evaluate(() => { document.querySelectorAll('*').forEach((e) => { if (e.scrollTop > 0) e.scrollTop = 0; }); window.scrollTo(0, 0); }); const bl = page.locator('button', { hasText: /^\s*Lưu\s*$/ }); log('NÚT Lưu: số=', await bl.count(), 'getByRole=', await btn.count(), 'disabled=', await bl.first().isDisabled().catch(() => 'n/a')); await bl.first().evaluate((el) => el.click()); await page.waitForTimeout(9000);
  log('URL sau Lưu', page.url().replace(BASE, ''));
  log('TOAST/ERR', (await page.locator('[role=alert], .p-toast-message, .p-message, [role=dialog]').allInnerTexts()).join(' | ').replace(/\s+/g, ' '));
  log('POSTS', JSON.stringify(posts));
  await page.screenshot({ path: __dirname + '/d-sau-luu.png', fullPage: true });
  const id = (page.url().match(/(\d{4,})/) || [])[1] || ((posts.join(' ').match(/"docHeaderId":\s*(\d+)/) || [])[1]);
  if (id) { fs.appendFileSync(__dirname + '/tao-moi.tsv', ['DOC_HEADER', id, 'T447-D', 'luong_chicuc3', new Date().toISOString()].join('\t') + '\n'); log('GHI tao-moi.tsv id', id); }
};



