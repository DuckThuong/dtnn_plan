module.exports = async (page, h) => {
  await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=37675', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(8000);
  const row = page.locator('text=Phiếu nhập kho').first();
  const plus = row.locator('xpath=following::*[self::button or self::span or self::i or self::svg][1]');
  await row.hover();
  const box = await row.boundingBox(); console.log(JSON.stringify(box));
  await page.mouse.click(box.x + box.width + 14, box.y + box.height/2);
  await page.waitForTimeout(8000);
  console.log('URL', page.url().replace(h.BASE,''));
  await h.shot('pnk-create-mo');
  console.log((await page.evaluate(() => { const m=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+50 && getComputedStyle(e).overflowY!='visible')[0]; return m.innerText.replace(/\s+/g,' '); })).slice(0,2500)); console.log(await page.evaluate(() => [...document.querySelectorAll('input,textarea')].map((e,i)=>i+':'+(e.value||'')+(e.disabled?'[dis]':'')).join(' | ')));
};

