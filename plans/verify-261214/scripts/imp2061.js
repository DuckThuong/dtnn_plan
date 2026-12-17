'use strict';
/* PM-2061 lần 2: Nhập từ Excel (KHÔNG Lưu) trên NHVK 34062, dòng PNK Dự thảo đầu. Chỉ grid-import được đi qua (lead-pwh).
 * node imp2061.js <file.xlsx> [tag]  — mỗi lần chạy một phiên trình duyệt mới. */
const fs = require('fs'); const path = require('path');
const pwh = require('./lead-pwh.js');
const OUT = path.resolve(__dirname, '..', 'PM-2061', 'lan-2');
const f = process.argv[2];
const tag = process.argv[3] || path.basename(f, '.xlsx');
const PNK = process.env.PNK || 'PNK/2278/2026/CC-HN';

async function serialPanel(page) {
  return page.evaluate(() => {
    const t = [...document.querySelectorAll('table')].find((x) => /Serial thiết bị/.test(x.innerText || '') && !/Số PNK/.test(x.innerText || ''));
    if (!t) return null;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let h = null; while (w.nextNode()) { if (/QUẢN LÝ SERIAL/i.test(w.currentNode.nodeValue)) { h = w.currentNode.parentElement; break; } }
    (h || t).scrollIntoView({ block: 'start' });
    const rows = [...t.querySelectorAll('tr')].map((tr) => [...tr.querySelectorAll('th,td')].map((c) => {
      const inp = c.querySelector('input'); return ((c.innerText || '').trim() + (inp ? ' {input=' + inp.value + '}' : '')).replace(/\s+/g, ' ');
    }));
    return { header: h ? h.textContent.trim().replace(/\s+/g, ' ') : null, rows };
  });
}

(async () => {
  const s = await pwh.open({ outDir: OUT });
  const { page } = s;
  const cur = { file: path.basename(f), pnk: PNK, importRequests: [], importResponses: [] };
  page.on('request', (q) => { if (/grid-import/.test(q.url())) cur.importRequests.push(q.method() + ' ' + q.url()); });
  page.on('response', async (res) => {
    if (/grid-import/.test(res.url())) { try { cur.importResponses.push({ status: res.status(), body: (await res.text()).slice(0, 3000) }); } catch (e) {} }
  });
  try {
    await page.goto(pwh.WEB + '/document-dynamic/menu/NHAP_HANG_QT/34062?docCode=NHVK&mode=view&goods=VT&method=NHAP_DTHAU', { waitUntil: 'domcontentloaded' });
    const row = page.locator('tr', { hasText: PNK }).first();
    try { await row.waitFor({ timeout: 25000 }); } catch (e) {
      // Màn mở thẳng bản ghi NHVK 34062 (PNK/2322) ⇒ bấm node "Nhập hàng vào kho" trên cây để về danh sách phiếu
      cur.viaTreeNode = true;
      await page.locator('text="Nhập hàng vào kho"').first().click();
      await row.waitFor({ timeout: 60000 });
    }
    cur.urlKhiChonPhieu = page.url();
    await page.waitForTimeout(3000);
    cur.row = (await row.innerText()).replace(/\s+/g, ' ');
    await row.click(); await page.waitForTimeout(7000);
    cur.truocNhap = await serialPanel(page);
    await page.screenshot({ path: path.join(OUT, tag + '-1-truoc-nhap.png') });
    const btn = page.locator('button:visible', { hasText: 'Nhập từ Excel' }).first();
    cur.importBtnEnabled = await btn.isEnabled();
    const [fc] = await Promise.all([page.waitForEvent('filechooser', { timeout: 20000 }), btn.click()]);
    await fc.setFiles(f);
    await page.waitForTimeout(2500);
    cur.toasts = await page.locator('[class*=toast-message], [class*=toast] [class*=detail], [role=alert]').allInnerTexts();
    await page.waitForTimeout(5000);
    cur.sauNhap = await serialPanel(page);
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, tag + '-2-sau-nhap.png') });
  } catch (e) {
    cur.error = e.message; cur.url = page.url();
    await page.screenshot({ path: path.join(OUT, tag + '-loi.png') }).catch(() => {});
  } finally {
    cur.blocked = s.blocked;
    fs.writeFileSync(path.join(OUT, tag + '.json'), JSON.stringify(cur, null, 2));
    console.log(JSON.stringify(cur, null, 1));
    await s.close();
  }
})();
