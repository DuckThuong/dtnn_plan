// Mở văn bản ID → Xem văn bản → lưu PDF, liệt kê nút popup; DOWN=1 thì bấm Tải file (Word) và lưu.
const fs = require('fs');
module.exports = async ({ page, log, BASE }) => {
  const out = __dirname + '/out', id = process.env.ID, tag = process.env.TAG;
  page.on('response', (r) => { if (new RegExp(`/${id}/(render|draft-word)`).test(r.url())) log('RESP', r.request().method(), r.status(), r.url().replace(BASE, ''), r.headers()['content-type'], r.headers()['content-disposition'] || ''); });
  await page.waitForTimeout(3000);
  await page.goto(`${BASE}/document-management/${id}`);
  await page.getByRole('button', { name: /Xem văn bản/ }).first().waitFor({ timeout: 120000 }); await page.waitForTimeout(4000);
  const rp = page.waitForResponse((r) => new RegExp(`/${id}/render`).test(r.url()), { timeout: 60000 }).catch(() => null);
  await page.getByRole('button', { name: /Xem văn bản/ }).first().click();
  const r = await rp; if (r) fs.writeFileSync(`${out}/${tag}.pdf`, await r.body());
  await page.waitForTimeout(5000);
  log('POPUP BTN', JSON.stringify((await page.locator('.p-dialog button, [role=dialog] button').evaluateAll((a) => a.map((b) => (b.innerText || b.getAttribute('aria-label') || b.title || '').trim())))));
  log('FILE INPUT', await page.locator('input[type=file]').evaluateAll((a) => a.map((x) => x.accept + '|' + (x.closest('[role=dialog],.p-dialog') ? 'popup' : 'form'))));
  await page.screenshot({ path: `${out}/${tag}.png` });
  if (process.env.DOWN === '1') { const [d] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.locator('[role=dialog] button').filter({ hasText: /Tải file/ }).first().click()]); log('DOWNLOAD', d.suggestedFilename()); await d.saveAs(`${out}/${tag}.docx`); }
};
