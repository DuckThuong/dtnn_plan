// E2E UI (chỉ đọc): mở chứng từ ở chế độ xem, bấm "Xem văn bản", chụp popup. ITEMS=MENU:CODE:id,... OUT=thư mục ảnh.
module.exports = async ({ page, log, BASE }) => {
  const env = process.env.ENVTAG; const out = process.env.OUT;
  for (const item of (process.env.ITEMS || '').split(',').filter(Boolean)) {
    const [menu, code, id] = item.split(':');
    try {
      const pdfResp = page.waitForResponse((r) => r.url().includes(`/business-minutes/${id}/render`), { timeout: 90000 }).catch(() => null);
      await page.goto(`${BASE}/document-dynamic/menu/${menu}/${id}?docCode=${code}&mode=view`);
      await page.waitForTimeout(12000);
      const btn = page.getByRole('button', { name: /Xem văn bản/i }).first();
      await btn.click({ timeout: 30000 });
      const r = await pdfResp;
      await page.waitForTimeout(8000);
      log(`UIVIEW|${env}|${code}|${id}|render=${r ? r.status() : 'none'}|${r ? r.url().split('?')[1] || '' : ''}`);
      await page.screenshot({ path: `${out}/${env}-${code}-${id}-popup-xem-van-ban.png`, fullPage: false });
    } catch (e) {
      log(`UIVIEW|${env}|${code}|${id}|ERR ${e.message.split('\n')[0]}`);
      await page.screenshot({ path: `${out}/${env}-${code}-${id}-popup-err.png` }).catch(() => {});
    }
  }
};
