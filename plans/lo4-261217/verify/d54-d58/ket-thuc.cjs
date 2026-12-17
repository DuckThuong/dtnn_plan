// D58: bấm node "Kết thúc nhập hàng" trên cây 37875 (nhánh KV3, dữ liệu có sẵn — CHỈ XEM, harness chặn mọi lệnh ghi) và liệt kê nút hiện ra.
module.exports = async ({ page, log, BASE }) => {
  const out = __dirname + '/out', who = process.env.WHO, id = 37875;
  await page.waitForTimeout(3000);
  await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=QDNH&mode=view&goods=LT&method=NHAP_KHAC&treeRoot=${id}`);
  await page.locator('.wf-tree-row').first().waitFor({ timeout: 60000 }); await page.waitForTimeout(5000);
  for (let k = 0; k < 8; k++) { const c = page.locator('.wf-tree-row[aria-expanded=false] .wf-tree-circle').first(); if (!(await c.count())) break; await c.click().catch(() => null); await page.waitForTimeout(700); }
  const btns = () => page.locator('button:visible').evaluateAll((a) => a.map((b) => (b.innerText || b.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ') + (b.disabled ? ' (khoá)' : '')).filter(Boolean));
  const truoc = await btns();
  await page.locator('.wf-tree-row').filter({ hasText: /Kết thúc nhập hàng/ }).first().click(); await page.waitForTimeout(6000);
  const sau = await btns();
  log(who, 'NUT TRUOC', JSON.stringify(truoc)); log(who, 'NUT SAU', JSON.stringify(sau)); log(who, 'URL', page.url().replace(BASE, ''));
  for (const t of await page.locator('[role=dialog],[role=alertdialog],.p-toast-message').allInnerTexts()) log(who, 'HOP THOAI', t.replace(/\s+/g, ' ').slice(0, 500));
  await page.screenshot({ path: `${out}/d58-ketthuc-${who}.png` });
};
