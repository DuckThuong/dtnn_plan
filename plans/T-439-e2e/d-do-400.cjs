// Dò nguyên nhân 400 khi tải lên trên bản tự tạo ID: so multipart gửi thẳng BE với multipart đi qua khung chạy.
const fs = require('fs');
module.exports = async ({ page, ctx, log, BASE, auth }) => {
  const id = process.env.ID, f = __dirname + '/out/2-da-sua.docx';
  await page.goto(`${BASE}/document-management/${id}`);
  const b = page.locator('button', { hasText: /^\s*Xem văn bản\s*$/ }).first(); await b.waitFor({ timeout: 120000 }); await page.waitForTimeout(5000);
  page.on('response', async (r) => { if (r.request().method() === 'POST' && /draft-word/.test(r.url())) { const q = r.request(); log('QUA KHUNG', r.status(), 'body gửi', (q.postDataBuffer() || []).length, 'byte (tệp', fs.statSync(f).size, ')', JSON.stringify(Object.entries(q.headers()).filter(([k]) => /screen|content-type/i.test(k))), (await r.text()).slice(0, 500)); } });
  await b.click(); await page.waitForTimeout(8000);
  await page.locator('[data-testid=preview-upload-word-input]').setInputFiles(f); await page.waitForTimeout(12000);
};
