// CHAN-DI UI chỉ đọc: mở chứng từ, bấm "Đổi người ký" để xem popup (GET signer-admin/options), chụp ảnh, đóng bằng Escape. Không xác nhận.
const OUT = __dirname + '/out';
module.exports = async ({ page, log, BASE }) => {
  const who = process.env.WHO || 'user';
  for (const id of (process.env.IDS || '23348').split(',').map(Number)) {
    page.on('response', async (r) => { if (r.url().includes(`/${id}/signer-admin/options`)) { let b = ''; try { b = (await r.text()).slice(0, 300); } catch {} log('RESP options', id, r.status(), b); } });
    await page.goto(`${BASE}/document-management/${id}`); await page.waitForTimeout(9000);
    const btn = page.locator('button:visible').filter({ hasText: /^\s*Đổi người ký\s*$/ }).first();
    if (!(await btn.count())) { log(who, id, 'KHONG CO NUT Doi nguoi ky'); continue; }
    await btn.click(); await page.waitForTimeout(4000);
    const dlg = (await page.locator('[role=dialog]').allInnerTexts()).join(' || ').replace(/\s+/g, ' ').slice(0, 600);
    const toast = (await page.locator('.p-toast-message').allInnerTexts().catch(() => [])).join(' | ').replace(/\s+/g, ' ').slice(0, 300);
    log(who, id, 'DIALOG=' + dlg, 'TOAST=' + toast);
    await page.screenshot({ path: `${OUT}/d-${who}-${id}-doi-nguoi-ky.png` });
    await page.keyboard.press('Escape');
  }
};
