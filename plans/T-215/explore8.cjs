const {login}=require('./lib.cjs');
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 await page.getByText('Quản lý nhập hàng',{exact:true}).first().click(); await page.waitForTimeout(5000);
 console.log('URL',page.url());
 console.log('BTN',JSON.stringify((await page.locator('button').allInnerTexts()).map(s=>s.trim()).filter(Boolean)));
 await page.screenshot({path:'anh/_ds-nhap.png'});
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
