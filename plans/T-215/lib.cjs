'use strict';
const fs=require('fs'),path=require('path');
const PW='C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME='C:/Program Files/Google/Chrome/Application/chrome.exe';
const SECRETS=path.join(process.env.APPDATA,'aat-runner','rooms','sq_zp4d4gppz48','phong','bi-mat.env');
const envv=(n)=>{const l=fs.readFileSync(SECRETS,'utf8').split(/\r?\n/).find(x=>x.startsWith(n+'='));return l.slice(n.length+1).trim();};
exports.login=async function(acc,opts={}){
  const {chromium}=require(PW);
  const b=await chromium.launch({executablePath:CHROME,headless:true});
  const ctx=await b.newContext({viewport:{width:1600,height:1000}});
  const page=await ctx.newPage();
  const WEB='http://localhost:4400';
  await page.goto(WEB+'/',{waitUntil:'domcontentloaded'});
  await page.waitForTimeout(3000);
  if(!(await page.locator('input[name=username], #username').count())){
    const btn=page.locator('button, a').filter({hasText:/Đăng nhập|SSO|Login/i}).first();
    if(await btn.count()){await btn.click();await page.waitForTimeout(3000);}
  }
  await page.locator('input[name=username], #username').first().fill(envv('DEV_ACC_'+acc+'_USER'));
  await page.locator('input[name=password], #password').first().fill(envv('DEV_ACC_'+acc+'_PASSWORD'));
  await Promise.all([page.waitForURL(u=>u.toString().startsWith(WEB),{timeout:30000}),page.locator('input[type=submit], button[type=submit], #kc-login').first().click()]);
  await page.waitForTimeout(4000);
  return {b,ctx,page,WEB};
};
