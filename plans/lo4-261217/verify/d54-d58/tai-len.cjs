// Popup Xem văn bản của Dự thảo → Tải lên file Word đã sửa → lưu PDF nạp lại → đóng → bấm "Gửi trình" và ghi lại hộp thoại (chưa xác nhận).
const fs = require('fs');
module.exports = async ({ page, log, BASE }) => {
  const out = __dirname + '/out', id = process.env.ID;
  page.on('response', async (r) => { if (new RegExp(`/${id}/(render|draft-word|submit)|qlvb-sign-chain`).test(r.url())) log('RESP', r.request().method(), r.status(), r.url().replace(BASE, ''), /json/.test(r.headers()['content-type'] || '') ? (await r.text().catch(() => '')).slice(0, 500) : r.headers()['content-type']); });
  await page.waitForTimeout(3000); await page.goto(`${BASE}/document-management/${id}`);
  await page.getByRole('button', { name: /Xem văn bản/ }).first().waitFor({ timeout: 120000 }); await page.waitForTimeout(4000);
  await page.getByRole('button', { name: /Xem văn bản/ }).first().click(); await page.waitForTimeout(6000);
  const rp = page.waitForResponse((r) => new RegExp(`/${id}/render`).test(r.url()), { timeout: 60000 }).catch(() => null);
  await page.locator('[data-testid=preview-upload-word-input]').setInputFiles(out + '/d54-word-da-sua.docx');
  const r = await rp; if (r) fs.writeFileSync(out + '/d54-b-duthao-tai-len.pdf', await r.body());
  await page.waitForTimeout(4000);
  await page.screenshot({ path: out + '/d54-b-duthao-tai-len.png' });
  log('POPUP TEXT', (await page.locator('[role=dialog]').first().innerText()).replace(/\s+/g, ' ').slice(0, 500));
  await page.locator('[role=dialog] button').filter({ hasText: /Gửi trình/ }).first().click(); await page.waitForTimeout(6000);
  for (const t of await page.locator('[role=dialog], [role=alertdialog]').allInnerTexts()) log('DIALOG', t.replace(/\s+/g, ' ').slice(0, 800));
  await page.screenshot({ path: out + '/d54-c-gui-trinh.png' });
};
