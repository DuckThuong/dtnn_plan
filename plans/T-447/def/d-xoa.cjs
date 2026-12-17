// T-449: xoá bản tự tạo [T447-D] qua nút Xóa trên giao diện. ID=<id>. Chỉ xoá khi Trích yếu bắt đầu bằng [T447-D].
module.exports = async ({ page, log, BASE }) => {
  const id = process.env.ID;
  const posts = [];
  page.on('response', (r) => { const q = r.request(); if (q.method() !== 'GET' && /config-engine\/api/.test(r.url())) posts.push(q.method() + ' ' + r.url().replace(BASE, '') + ' ' + r.status()); });
  await page.route(/\/(submit|save-and-submit|approve|reject|cancel|start|finish)(\?.*)?$/i, (route) => route.abort());
  await page.goto(BASE + `/document-management/${id}/view`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(15000);
  const ab = await page.locator('textarea').first().inputValue();
  if (!/^\[T447-D\]/.test(ab)) { log('KHÔNG XOÁ: trích yếu không mang dấu [T447-D]:', ab); return; }
  await page.locator('button', { hasText: /^\s*Xóa\s*$/ }).first().evaluate((el) => el.click()); await page.waitForTimeout(3000);
  log('DIALOG', (await page.locator('[role=dialog], .p-dialog, .p-confirmdialog').allInnerTexts()).join(' | ').replace(/\s+/g, ' '));
  const ok = page.locator('[role=dialog] button, .p-dialog button, .p-confirmdialog button').filter({ hasText: /Xóa|Đồng ý|Xác nhận|Có/ }).last();
  await ok.evaluate((el) => el.click()); await page.waitForTimeout(8000);
  log('URL sau xoá', page.url().replace(BASE, ''));
  log('POSTS', JSON.stringify(posts));
};
