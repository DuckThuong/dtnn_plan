module.exports = async (page, h) => {
  page.on('response', async (r)=>{ if(r.request().method()!=='GET' && /business-minutes\/(create|[0-9]+)/.test(r.url())) console.log('RESP', r.status(), r.url().replace(h.BASE,''), (await r.text().catch(()=>'')).slice(0,500)); });
  await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=37675', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(8000);
  const row = page.locator('text=Phiếu nhập kho').first(); const box = await row.boundingBox();
  await page.mouse.click(box.x + box.width + 14, box.y + box.height/2);
  await page.waitForTimeout(9000);
  const inp = page.locator('input,textarea');
  const setDate = async (i, v) => { await inp.nth(i).click(); await inp.nth(i).fill(v); await page.keyboard.press('Enter'); await page.keyboard.press('Escape'); };
  await setDate(3, '11/12/2026');
  await inp.nth(7).fill('1000');
  await setDate(8, '11/12/2026');
  await inp.nth(9).fill('E2E-261211 Người giao');
  await inp.nth(16).click(); await inp.nth(16).fill('2'); await page.keyboard.press('Tab'); await page.waitForTimeout(1500);
  console.log(await page.evaluate(() => [...document.querySelectorAll('input,textarea')].map((e,i)=>i+':'+(e.value||'')+(e.disabled?'[dis]':'')).join(' | ')));
  await h.shot('pnk2-dien-form');
  await page.locator('button').filter({hasText:/^\s*Lưu\s*$/}).first().click();
  await page.waitForTimeout(7000);
  await h.shot('pnk2-sau-luu');
  console.log('URL', page.url().replace(h.BASE,''));
};

