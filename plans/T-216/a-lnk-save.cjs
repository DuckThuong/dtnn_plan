module.exports = async (page, h) => {
  page.on('response', async (r)=>{ if(r.request().method()!=='GET' && /business-minutes\/(create|[0-9]+)/.test(r.url())) console.log('RESP', r.status(), r.url().replace(h.BASE,''), (await r.text().catch(()=>'')).slice(0,600)); });
  await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=37675', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(12000);
  await page.locator('textarea').first().fill('E2E-261211 LNK VT căn cứ kiểm thử');
  const inp = page.locator('input');
  await inp.nth(4).click(); await inp.nth(4).fill('31/12/2026'); await page.keyboard.press('Enter'); await page.keyboard.press('Escape');
  await inp.nth(5).click(); await inp.nth(5).fill('10'); await page.keyboard.press('Tab');
  await page.waitForTimeout(2000);
  await page.evaluate(() => { const m=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+50 && getComputedStyle(e).overflowY!='visible')[0]; m.scrollTop=m.scrollHeight; });
  await page.waitForTimeout(800);
  await inp.nth(6).fill('E2E-261211'); await h.shot('lnk-dien-form'); const sv = page.locator('button').filter({hasText:/^\s*Lưu\s*$/}).first(); await sv.click(); await page.waitForTimeout(6000); await h.shot('lnk-sau-luu'); console.log('URL', page.url().replace(h.BASE,'')); console.log((await page.evaluate(()=>[...document.querySelectorAll('.p-toast-message,.toast,[role=alert]')].map(e=>e.innerText).join(' / '))));
  console.log(await page.evaluate(() => [...document.querySelectorAll('input')].map((e,i)=>i+':'+e.value+(e.disabled?'[dis]':'')).join(' | ')));
};



