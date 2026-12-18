// D5 UI bước 3: Xác nhận cảnh báo Người giao -> popup chuỗi ký (dump) 
const OUT = __dirname + '/out';
module.exports = async ({ page, api, log, BASE }) => {
  const id = process.env.NEW_ID; const st = async () => { const r = await api('GET', `/config-engine/api/business-minutes/${id}`); const x = (r.body && r.body.data) || {}; return JSON.stringify({ s: x.approvalStatus, mode: x.signSubmitMode }); };
  page.on('response', async (r) => { if (new RegExp(`/${id}/(signer-plan|signers|submit)`).test(r.url())) { let b = ''; try { b = (await r.text()).slice(0, 700); } catch {} log('RESP', r.request().method(), r.status(), r.url().replace(BASE, '').split('?')[0], r.request().method() !== 'GET' ? b : ''); } });
  await page.goto(`${BASE}/document-management/${id}`);
  await page.locator('button').filter({ hasText: /Gửi trình/ }).first().waitFor({ timeout: 120000 }); await page.waitForTimeout(2500);
  await page.locator('button').filter({ hasText: /Gửi trình/ }).first().click(); await page.waitForTimeout(2500);
  await page.getByText('Trình duyệt trong hệ thống').first().click(); await page.waitForTimeout(800);
  const dl = () => page.locator('[role=dialog]').last();
  await dl().locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }).last().click(); await page.waitForTimeout(5000);
  await dl().locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }).last().click(); await page.waitForTimeout(6000);
  await page.screenshot({ path: `${OUT}/d5-3-chuoi-ky.png`, fullPage: true });
  for (const t of await page.locator('[role=dialog],.p-toast-message').allInnerTexts()) log('DIALOG', t.replace(/\s+/g, ' ').slice(0, 1200));
  log('SAU', await st());
};
