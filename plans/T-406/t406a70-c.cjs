const fs = require('node:fs');
module.exports = async ({ page, log, BASE }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const posts = [];
  page.on('response', async (r) => { const q = r.request(); if (q.method() === 'POST' && /business-minutes/.test(r.url())) { let b = ''; try { b = (await r.text()).slice(0, 500); } catch {} posts.push({ u: r.url().replace(BASE, ''), s: r.status(), b }); } });
  await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=TBNH&treeNode=chi-cuc-1-sp_TBNH&goods=LT&method=NHAP_DTHAU&treeRoot=36712');
  await page.getByText('Số hợp đồng', { exact: true }).first().waitFor({ timeout: 90000 });
  await page.waitForTimeout(6000);
  await page.locator('#NOTICE_CONTENT').fill('T-406 A70 ca c: khong chon So HD');
  const dts = page.locator('p-datepicker input, input.p-datepicker-input, cmm-date-picker input').filter({ hasNot: page.locator('[disabled]') });
  const n = await page.locator('input[id^="cmm-dpk"]').count(); log('so o ngay', n);
  const f = async (i, v) => { const el = page.locator('input[id^="cmm-dpk"]').nth(i); await el.click(); await el.fill(v); await el.press('Enter'); await el.press('Tab'); };
  await f(0, '20/12/2026 08:00'); await f(1, '21/12/2026 08:00');
  await page.locator('tr', { hasText: 'DK-HN-01' }).locator('input[type=checkbox], [role=checkbox], .p-checkbox-box').first().click();
  await page.waitForTimeout(1500);
  const st = await page.evaluate(() => { const g = [...document.querySelectorAll('div.cmm-form-group')].find(e => e.querySelector('label') && /Số hợp đồng/.test(e.innerText)); const l = g.querySelector('.p-select-label'); return { soHD: l && l.innerText.trim(), dates: [...document.querySelectorAll('input[id^="cmm-dpk"]')].map(i => i.value) }; });
  log('TRƯỚC LƯU', JSON.stringify(st));
  await page.screenshot({ path: __dirname + '/t406-a70-c-truoc-luu.png' });
  await page.getByRole('button', { name: /Lưu nháp/ }).first().click(); await page.waitForTimeout(8000);
  log('URL sau lưu', page.url());
  log('TOAST/ERR', (await page.locator('[role=alert], .p-toast-message, .p-message, [role=dialog]').allInnerTexts()).join(' | ').replace(/\s+/g, ' '));
  log('POSTS', JSON.stringify(posts));
  await page.screenshot({ path: __dirname + '/t406-a70-c-sau-luu.png' });
  const m = page.url().match(/NHAP_HANG_QT\/(\d+)/);
  const hit = posts.find(p => p.s === 200);
  const id = m ? m[1] : (hit && (hit.b.match(/"docHeaderId":\s*(\d+)/) || [])[1]);
  if (id) { const dn = (hit && (hit.b.match(/"docNo":\s*"([^"]*)"/) || [])[1]) || ''; fs.appendFileSync(__dirname + '/tao-moi.tsv', ['DOC_HEADER', id, dn, 'TBNH', 'admin_dtnn', new Date().toISOString(), 'A70 ca c: khong chon Số HD, Lưu nháp'].join('\t') + '\n'); log('GHI tao-moi.tsv id', id); }
};
