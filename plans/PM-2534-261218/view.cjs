// E2E chỉ đọc: màn QLVB → mở văn bản → Xem văn bản; lưu PDF do BE local dựng + chụp từng trang trong popup.
// Chạy qua dev.cjs với BASE=http://localhost:4400 CE_LOCAL=http://localhost:8104 OUT=<thư mục> DOC_IDS=21848,19925
const fs = require('node:fs');
module.exports = async ({ page, log }) => {
  const out = process.env.OUT;
  for (const id of (process.env.DOC_IDS || '21848').split(',')) {
    await page.goto(process.env.BASE + `/document-management/${id}/view`); await page.waitForTimeout(6000);
    const wait = page.waitForResponse((r) => new RegExp(`/business-minutes/${id}/render\\?.*view=true`).test(r.url()), { timeout: 180000 });
    await page.getByRole('button', { name: /xem v.n b.n/i }).first().click();
    const resp = await wait;
    const body = await resp.body();
    const ct = resp.headers()['content-type'];
    log(`#${id} render status=${resp.status()} type=${ct} bytes=${body.length}`);
    if (/pdf/.test(ct)) fs.writeFileSync(`${out}\\qd-${id}.pdf`, body);
    else log(`#${id} body`, body.toString('utf8').slice(0, 400));
    await page.waitForTimeout(6000);
    const dlg = page.locator('[role=dialog],.p-dialog').last();
    await dlg.screenshot({ path: `${out}\\qd-${id}-p1.png` });
    // cuộn trong khung xem để chụp các trang sau (phụ lục)
    for (let i = 2; i <= 4; i++) {
      const moved = await dlg.evaluate((el) => {
        const sc = [...el.querySelectorAll('*')].filter((n) => n.scrollHeight > n.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(n).overflowY));
        const box = sc.sort((a, b) => b.scrollHeight - a.scrollHeight)[0];
        if (!box) return false;
        const before = box.scrollTop; box.scrollTop += box.clientHeight * 0.9; return box.scrollTop !== before;
      });
      if (!moved) break;
      await page.waitForTimeout(2500);
      await dlg.screenshot({ path: `${out}\\qd-${id}-p${i}.png` });
    }
    await page.keyboard.press('Escape'); await page.waitForTimeout(1500);
  }
};
