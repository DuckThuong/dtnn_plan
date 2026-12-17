module.exports = async (page, h) => {
  await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=37675', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(12000);
  await page.locator('textarea').first().fill('E2E-261211 LNK VT căn cứ kiểm thử');
  const inp = page.locator('input');
  await inp.nth(4).click(); await inp.nth(4).fill('31/12/2026'); await page.keyboard.press('Enter'); await page.keyboard.press('Escape');
  await inp.nth(5).click(); await inp.nth(5).fill('10'); await page.keyboard.press('Tab');
  await page.waitForTimeout(2000);
  await page.evaluate(() => { const m=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+50 && getComputedStyle(e).overflowY!='visible')[0]; m.scrollTop=m.scrollHeight; });
  await page.waitForTimeout(800);
  await h.shot('lnk-dien-form');
  console.log(await page.evaluate(() => [...document.querySelectorAll('input')].map((e,i)=>i+':'+e.value+(e.disabled?'[dis]':'')).join(' | ')));
};
