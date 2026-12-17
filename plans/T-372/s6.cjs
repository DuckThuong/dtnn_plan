const { login, OUT, WEB } = require('./ui.cjs');
const SAVE = process.argv[2] === 'save';
(async () => {
  const { b, page: p } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  await p.setViewportSize({ width: 1700, height: 1800 });
  const net=[]; p.on('response', async r=>{ const q=r.request(); if(['POST','PUT'].includes(q.method()) && /business-minutes/.test(r.url()) && !/search|field-options|render|lookup|check/.test(r.url())){ let t=''; try{t=(await r.text()).slice(0,250)}catch{} net.push(q.method()+' '+r.url().replace(WEB,'')+' '+r.status()+' '+t);} });
  await p.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/38206?docCode=QDNH&mode=view&goods=LT&method=NHAP_DTHAU', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(8000);
  await p.locator('text=Lệnh nhập kho').first().locator('xpath=..').locator('i, svg, button').last().click();
  await p.waitForTimeout(7000);
  const dl = p.locator('label[for=DEADLINE_DATE]').locator('xpath=..').locator('input').first();
  await dl.click(); await dl.fill('31/12/2026'); await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  await p.locator('textarea').first().fill('Căn cứ QĐ giao nhiệm vụ nhập hàng 1558/QĐ-CC-HN và HĐ T371-PM2543-LT-01/HĐMB (T-372 PM-2543)');
  await p.locator('p-treeselect').first().click(); await p.waitForTimeout(1500);
  await p.locator('.p-tree-node-label:visible', { hasText: /^\s*E2E1114BLK NK BG lt-dthau\s*$/ }).first().click();
  await p.waitForTimeout(2500);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: OUT + '/s6-b.png' });
  console.log((await p.locator('table tbody tr:first-child td').allInnerTexts()).map(s=>s.trim()).join(' | '));
  console.log('inputs:', await p.locator('table tbody tr:first-child td input').count(), 'selects:', await p.locator('table tbody tr:first-child td p-select').count());  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });


