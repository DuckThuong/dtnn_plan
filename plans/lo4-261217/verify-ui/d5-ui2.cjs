// D5 UI bước 2: tiếp tục từ NEW_ID — chọn "Trình duyệt trong hệ thống" -> Xác nhận -> chụp popup chuỗi ký
const OUT = __dirname + '/out';
module.exports = async ({ page, api, log, BASE }) => {
  const id = process.env.NEW_ID; const st = async () => { const r = await api('GET', `/config-engine/api/business-minutes/${id}`); const x = (r.body && r.body.data) || {}; return JSON.stringify({ s: x.approvalStatus, mode: x.signSubmitMode }); };
  page.on('response', (r) => { if (new RegExp(`/${id}/(signer-plan|signers|submit)`).test(r.url())) log('RESP', r.request().method(), r.status(), r.url().replace(BASE, '').split('?')[0]); });
  await page.goto(`${BASE}/document-management/${id}`);
  await page.locator('button').filter({ hasText: /Gửi trình/ }).first().waitFor({ timeout: 120000 }); await page.waitForTimeout(2500);
  log('TRUOC', await st());
  await page.locator('button').filter({ hasText: /Gửi trình/ }).first().click(); await page.waitForTimeout(2500);
  await page.getByText('Trình duyệt trong hệ thống').first().click(); await page.waitForTimeout(800);
  await page.locator('[role=dialog] button').filter({ hasText: /^\s*Xác nhận\s*$/ }).last().click(); await page.waitForTimeout(6000);
  await page.screenshot({ path: `${OUT}/d5-3-chuoi-ky.png`, fullPage: true });
  for (const t of await page.locator('[role=dialog],.p-dialog,.p-toast-message').allInnerTexts()) log('DIALOG', t.replace(/\s+/g, ' ').slice(0, 1200));
  log('SAU', await st());
};
